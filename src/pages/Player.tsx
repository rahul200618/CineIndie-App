import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { useAuth } from '../App';
import { IFilm } from '../types';
import { X, Loader2, Heart, RotateCcw, MessageSquare, ShieldCheck, Users } from 'lucide-react';
import DonationModal from '../components/DonationModal';
import ChatPanel from '../components/ChatPanel';
import { io, Socket } from 'socket.io-client';

// Declare global Vimeo object
declare global {
  interface Window {
    Vimeo: any;
  }
}

const Player: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [film, setFilm] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [ended, setEnded] = useState(false);
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [isSyncEnabled, setIsSyncEnabled] = useState(true); // Toggle sync
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  // Socket and Player Refs
  const socketRef = useRef<Socket | null>(null);
  const playerRef = useRef<any>(null);
  const isPlayingRef = useRef(false);
  const isSeekingRef = useRef(false); // prevent loop
  const remoteActionRef = useRef(false);

  useEffect(() => {
    const fetchFilm = async () => {
      if (id) {
        if (isBrowserOffline()) {
          notifyOfflineMode();
        }
        try {
          const data = await cineApi.films.getById(id);
          setFilm(data || null);
        } catch (error) {
          if (isOfflineError(error)) {
            notifyOfflineMode();
          } else {
            console.error("Error loading film:", error);
          }
        }
      }
      setLoading(false);
    };
    fetchFilm();
  }, [id, user]);

  useEffect(() => {
    if (!id || !user || !isSyncEnabled) return;

    const socketUrl = (import.meta as any).env?.VITE_SOCKET_URL;
    const isLocalServer =
      typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);

    // Vercel serverless functions do not host persistent Socket.IO connections unless VITE_SOCKET_URL is provided.
    if (!socketUrl && !isLocalServer) {
      return;
    }

    socketRef.current = socketUrl ? io(socketUrl) : io();
    socketRef.current.emit('join_room', id);

    socketRef.current.on('video_action', (data: any) => {
       if (!isSyncEnabled) return;
       // We ignore actions sent by ourselves (though the server should only broadcast to others)
       if (data.senderId === user.uid) return;
       
       if (playerRef.current) {
          remoteActionRef.current = true;
          playerRef.current.setCurrentTime(data.time).then(() => {
             if (data.action === 'play') {
                playerRef.current.play().finally(() => { remoteActionRef.current = false; });
             } else if (data.action === 'pause') {
                playerRef.current.pause().finally(() => { remoteActionRef.current = false; });
             } else if (data.action === 'seek') {
                if (isPlayingRef.current) {
                  playerRef.current.play().finally(() => { remoteActionRef.current = false; });
                } else {
                  remoteActionRef.current = false;
                }
             }
          }).catch((err: any) => {
              console.error(err);
              remoteActionRef.current = false;
          });
       }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave_room', id);
        socketRef.current.disconnect();
      }
    };
  }, [id, user, isSyncEnabled]);

  useEffect(() => {
    // Initialize Vimeo Player when iframe and film are ready
    if (!loading && film && iframeRef.current && window.Vimeo) {
        const player = new window.Vimeo.Player(iframeRef.current);
        playerRef.current = player;
        
        player.on('ended', () => {
            setEnded(true);
            isPlayingRef.current = false;
        });

        player.on('play', (data: any) => {
            setEnded(false);
            isPlayingRef.current = true;
            if (remoteActionRef.current || !isSyncEnabled || !user) return;
            socketRef.current?.emit('video_action', { roomId: id, action: 'play', time: data.seconds, senderId: user.uid });
        });

        player.on('pause', (data: any) => {
            isPlayingRef.current = false;
            if (remoteActionRef.current || !isSyncEnabled || !user) return;
            socketRef.current?.emit('video_action', { roomId: id, action: 'pause', time: data.seconds, senderId: user.uid });
        });

        player.on('seeked', (data: any) => {
            if (remoteActionRef.current || !isSyncEnabled || !user) return;
            socketRef.current?.emit('video_action', { roomId: id, action: 'seek', time: data.seconds, senderId: user.uid });
        });

        player.on('timeupdate', (data: any) => {
            // Save progress every 10 seconds
            if (user && id && Math.floor(data.seconds) % 10 === 0) {
               cineApi.users.updatePlaybackProgress(user.uid, id, data.seconds);
            }
        });

        // Resume playback if we have saved progress
        if (user?.progress && user.progress[id!]) {
           const savedTime = user.progress[id!];
           if (savedTime > 0) {
             player.setCurrentTime(savedTime).catch(console.error);
           }
        }

        return () => {
            player.off('ended');
            player.off('play');
            player.off('pause');
            player.off('seeked');
            player.off('timeupdate');
        };
    }
  }, [loading, film, isSyncEnabled, id, user]);

  const handleReplay = () => {
      if (playerRef.current) {
          playerRef.current.play();
          setEnded(false);
      }
  };

  if (loading) {
//... (unchanged content below)
    return (
      <div className="h-screen w-full bg-cinema-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-white w-8 h-8" />
      </div>
    );
  }

  if (!film) {
    return (
      <div className="h-screen w-full bg-cinema-950 flex flex-col items-center justify-center text-white">
        <p className="text-xl font-serif">Film not found.</p>
        <button onClick={() => navigate('/')} className="mt-6 border border-white/20 px-6 py-2 hover:bg-white/10 transition-colors">Go Home</button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col h-screen w-screen overflow-hidden">
      {/* Header/Controls */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start z-20 pointer-events-none group">
        <div className="pointer-events-auto bg-black/50 backdrop-blur-md p-4 rounded-sm border border-white/10 transition-opacity duration-300 opacity-60 hover:opacity-100 flex items-center gap-4">
           <div>
             <h1 className="text-white font-serif text-xl">{film.title}</h1>
             <p className="text-gray-300 text-sm mt-1">{film.director} • {film.year}</p>
           </div>
           <div className="bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-full flex items-center gap-2">
             <ShieldCheck className="w-4 h-4 text-green-500" />
             <span className="text-[10px] text-green-500 font-bold tracking-widest uppercase">Mux Secure Stream</span>
           </div>
        </div>
        <div className="flex items-center gap-4 pointer-events-auto">
          <button
             onClick={() => setIsSyncEnabled(!isSyncEnabled)}
             className={`px-4 py-2 flex items-center gap-2 backdrop-blur-md rounded-full transition-colors text-white border text-sm font-medium ${isSyncEnabled ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-white/10 hover:bg-white/20 border-white/10'}`}
          >
             <Users className="w-4 h-4" /> 
             {isSyncEnabled ? 'Watch Party: ON' : 'Watch Party: OFF'}
          </button>
          <button 
            onClick={() => setShowChat(!showChat)}
            className={`p-3 backdrop-blur-md rounded-full transition-colors text-white border ${showChat ? 'bg-cinema-accent text-cinema-950 border-cinema-accent' : 'bg-white/10 hover:bg-white/20 border-white/10'}`}
          >
            <MessageSquare className="w-6 h-6" />
          </button>
          <button 
            onClick={() => navigate(-1)}
            className="p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-colors text-white border border-white/10"
          >
            <X className="w-6 h-6 hover:scale-110 transition-transform" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex w-full h-full relative">
        <div className={`relative flex-1 bg-black transition-all duration-300 ${showChat ? 'mr-80' : ''}`}>
          {/* End Screen Overlay */}
          {ended && (
              <div className="absolute inset-0 z-30 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-700">
                  <div className="text-center max-w-lg px-6">
                      <h2 className="text-3xl md:text-5xl font-serif text-white mb-6">{film.title}</h2>
                      <p className="text-cinema-muted text-lg mb-8">Directed by {film.director}</p>
                      
                      <div className="bg-cinema-900 border border-cinema-800 p-8 rounded-sm mb-8">
                          <p className="text-white mb-6 font-serif text-xl italic">
                              "Independent cinema relies on the support of viewers like you."
                          </p>
                          <button 
                            onClick={() => setIsDonationOpen(true)}
                            className="bg-cinema-accent text-cinema-950 font-bold px-8 py-3 rounded-sm hover:bg-white transition-colors flex items-center justify-center mx-auto"
                          >
                              <Heart className="w-5 h-5 mr-2 fill-current" />
                              Support the Filmmaker
                          </button>
                      </div>

                      <div className="flex gap-6 justify-center">
                          <button onClick={handleReplay} className="flex items-center text-cinema-muted hover:text-white transition-colors">
                              <RotateCcw className="w-4 h-4 mr-2" /> Watch Again
                          </button>
                          <button onClick={() => navigate('/')} className="flex items-center text-cinema-muted hover:text-white transition-colors">
                              Back to Home
                          </button>
                      </div>
                  </div>
              </div>
          )}

          {/* User Watermark (Content Protection) */}
          {user && (
            <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden opacity-10 select-none flex flex-wrap content-center justify-center font-mono text-2xl text-white uppercase transform -rotate-12 space-x-12 space-y-24">
               {Array(30).fill(user.email || user.uid).map((id, i) => (
                 <span key={i} className="px-12 whitespace-nowrap">{id}</span>
               ))}
            </div>
          )}

          {/* Video Player */}
          <div className="absolute inset-0 w-full h-full bg-black flex items-center justify-center">
            <iframe
              ref={iframeRef}
              src={`https://player.vimeo.com/video/${film.vimeoId}?autoplay=1&title=0&byline=0&portrait=0`}
              className="w-full h-full"
              frameBorder="0"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              title={film.title}
            ></iframe>
          </div>
        </div>

        {/* Chat Panel */}
        {showChat && (
          <div className="absolute right-0 top-0 bottom-0 w-80 z-20 shadow-2xl animate-in slide-in-from-right duration-300 border-l border-white/10">
             <ChatPanel filmId={film._id} />
          </div>
        )}
      </div>

      {isDonationOpen && (
        <DonationModal 
          onClose={() => setIsDonationOpen(false)} 
          filmId={film._id} 
          filmTitle={film.title}
          directorName={film.director}
        />
      )}
    </div>
  );
};

export default Player;