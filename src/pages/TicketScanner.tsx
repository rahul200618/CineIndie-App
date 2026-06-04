import React, { useState, useEffect } from 'react';
import { useAuth, useToast } from '../App';
import { 
  QrCode, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Users, 
  Ticket, 
  Film, 
  Calendar, 
  MapPin, 
  ArrowLeft,
  Camera,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cineApi } from '../services/api';
import { Html5Qrcode } from 'html5-qrcode';

const TicketScanner = () => {
    const [scannedData, setScannedData] = useState<string>('');
    const [status, setStatus] = useState<'idle' | 'verified' | 'already_scanned' | 'invalid'>('idle');
    const [message, setMessage] = useState<string>('');
    const [ticketDetails, setTicketDetails] = useState<any | null>(null);
    const [screeningStats, setScreeningStats] = useState<any | null>(null);
    const { user } = useAuth();
    const { showToast } = useToast();
    const [scannerActive, setScannerActive] = useState(true);
    const [cameraInitError, setCameraInitError] = useState<string | null>(null);

    useEffect(() => {
        if (!scannerActive) return;
        
        let html5QrCode: Html5Qrcode | null = null;
        setCameraInitError(null);
        
        const timer = setTimeout(() => {
            try {
                html5QrCode = new Html5Qrcode("reader");
                html5QrCode.start(
                    { facingMode: "environment" }, // Forces the back/rear camera strictly
                    { 
                        fps: 10, 
                        qrbox: { width: 250, height: 250 } 
                    },
                    (decodedText) => {
                        handleScan(decodedText);
                    },
                    (error) => {
                        // ignore default frame matching warnings to keep log silent
                    }
                ).catch((err) => {
                    console.error("Camera access error:", err);
                    setCameraInitError("Rear camera not found or permission denied. Please ensure you are on a smartphone / tablet with a working back camera and have allowed access.");
                });
            } catch (err: any) {
                console.error("Html5Qrcode constructor error:", err);
            }
        }, 400);

        return () => {
            clearTimeout(timer);
            if (html5QrCode) {
                try {
                    if (html5QrCode.isScanning) {
                        html5QrCode.stop().catch(error => {
                            console.error("Failed to stop html5Qrcode. ", error);
                        });
                    }
                } catch (e) {
                    // already stopped or not active
                }
            }
        };
    }, [scannerActive]);
    
    useEffect(() => {
         // Custom style tweaks to override default html5-qrcode styles for a clean design
         const style = document.createElement('style');
         style.innerHTML = `
           #reader { border: none !important; position: relative; }
           #reader video { width: 100% !important; height: 100% !important; object-fit: cover !important; border-radius: 8px; }
         `;
         document.head.appendChild(style);
         return () => { document.head.removeChild(style); }
    }, []);

    const isProcessingRef = React.useRef(false);

    const processTicket = async (ticketId: string) => {
        if (isProcessingRef.current) return;
        isProcessingRef.current = true;

        try {
            setCameraInitError(null);
            let displayId = (ticketId || '').trim();
            if (!displayId) {
                throw new Error("Scanned data is empty.");
            }

            try {
                // Try parsing as JSON if the QR code represents JSON
                const parsed = JSON.parse(ticketId);
                displayId = parsed.transactionId || ticketId;
            } catch (e) {
                // Not JSON, check if it's a URL and see if we can extract parameters
                if (displayId.startsWith('http://') || displayId.startsWith('https://')) {
                    try {
                        const url = new URL(displayId);
                        const idParam = url.searchParams.get('id') || url.searchParams.get('ticketId') || url.searchParams.get('transactionId');
                        if (idParam) {
                            displayId = idParam;
                        } else {
                            const segments = url.pathname.split('/').filter(Boolean);
                            if (segments.length > 0) {
                                displayId = segments[segments.length - 1];
                            }
                        }
                    } catch (urlErr) {
                        // ignore
                    }
                }
            }

            displayId = displayId.trim();

            const lowerId = displayId.toLowerCase();
            if (
                !displayId ||
                displayId.length < 5 ||
                displayId.includes('/') ||
                lowerId === 'http' ||
                lowerId === 'https' ||
                lowerId === 'generate' ||
                lowerId.startsWith('http') ||
                lowerId === 'undefined' ||
                lowerId === 'null'
            ) {
                throw new Error("Invalid ticket QR code format.");
            }

            // Real backend call
            const result = await cineApi.screenings.checkInTicket(displayId);
            
            if (result && result.status === 'already_scanned') {
                setStatus('already_scanned');
                setTicketDetails(result.ticket);
                setScreeningStats(result.stats);
                setScannerActive(false);
                setMessage(result.message || 'Ticket has already been verified.');
            } else if (result && result.status === 'verified') {
                setStatus('verified');
                setTicketDetails(result.ticket);
                setScreeningStats(result.stats);
                setScannerActive(false);
                setMessage(result.message || 'Check-in validated!');
            } else {
                setStatus('invalid');
                setTicketDetails(null);
                setScreeningStats(null);
                setScannerActive(false);
                setMessage('Invalid Scanner Response.');
            }
        } catch (err: any) {
            setStatus('invalid');
            setScannerActive(false);
            setTicketDetails(null);
            setScreeningStats(null);
            
            let errorMsg = 'Invalid ticket ID or QR code format.';
            if (err.message) {
                try {
                    const parsedError = JSON.parse(err.message);
                    if (parsedError && parsedError.error) {
                        errorMsg = parsedError.error;
                    } else {
                        errorMsg = err.message;
                    }
                } catch (jsonErr) {
                    errorMsg = err.message;
                }
            }
            setMessage(errorMsg);
        }
    };

    const handleScan = (decodedText: string) => {
        if (status !== 'idle' || isProcessingRef.current) return;
        processTicket(decodedText);
    };

    const handleSimulateScan = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!scannedData || status !== 'idle' || isProcessingRef.current) return;
        processTicket(scannedData);
    };

    const autoResetTimerRef = React.useRef<NodeJS.Timeout | null>(null);

    const handleScanAgain = () => {
        if (autoResetTimerRef.current) {
            clearTimeout(autoResetTimerRef.current);
            autoResetTimerRef.current = null;
        }
        setStatus('idle');
        setMessage('');
        setTicketDetails(null);
        setScannedData('');
        setScannerActive(true);
        isProcessingRef.current = false;
    };

    useEffect(() => {
        if (status === 'verified') {
            autoResetTimerRef.current = setTimeout(() => {
                handleScanAgain();
            }, 3000);
        }
        return () => {
            if (autoResetTimerRef.current) {
                clearTimeout(autoResetTimerRef.current);
            }
        };
    }, [status]);

    const attendancePercentage = screeningStats 
        ? Math.min(100, Math.round((screeningStats.totalCheckedInSeats / (screeningStats.totalBookedSeats || 1)) * 100))
        : 0;

    return (
        <div id="ticket-scanner-root" className="min-h-screen bg-cinema-950 text-white selection:bg-cinema-700 selection:text-white pb-20">
            {/* Header navigation bar */}
            <div className="border-b border-cinema-900 bg-cinema-950/85 backdrop-blur sticky top-0 z-40">
                <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/admin" className="flex items-center gap-2 text-cinema-muted hover:text-white transition-colors text-xs uppercase tracking-widest font-mono">
                        <ArrowLeft className="w-4 h-4 text-cinema-accent" />
                        <span>Studio Dashboard</span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-cinema-text">Gate Scanner Live</span>
                    </div>
                </div>
            </div>

            <div className="max-w-xl mx-auto px-6 mt-12">
                <header className="text-center mb-8">
                    <div className="inline-flex p-3 rounded-full bg-cinema-800 border border-cinema-700 mb-4 text-cinema-text">
                        <QrCode className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-display font-medium text-white tracking-tight mb-2">Gate Control Scanner</h1>
                    <p className="text-cinema-muted text-xs uppercase tracking-widest">Enforcing strict double-entry prevention & attendance tracking</p>
                </header>

                {cameraInitError && (
                    <div className="bg-red-950/40 border border-red-900/60 p-4 rounded mb-6 text-xs text-red-300 font-mono leading-relaxed">
                        <p className="font-bold flex items-center gap-2 mb-1"><AlertTriangle className="w-4 h-4 text-red-400" /> CAMERA CONFIGURATION NOTICE</p>
                        <p>{cameraInitError}</p>
                    </div>
                )}

                <div className="bg-cinema-900 border border-cinema-800 rounded-lg shadow-2xl overflow-hidden relative">
                    {/* Upper scanning frame / results screen */}
                    <div className="relative aspect-[4/3] bg-black flex items-center justify-center overflow-hidden">
                        
                        {scannerActive && (
                            <div className="absolute inset-0 z-0">
                                <div id="reader" className="w-full h-full bg-black"></div>
                            </div>
                        )}

                        {/* Scanner viewfinder overlay (reticle) shown when idle */}
                        {status === 'idle' && scannerActive && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                                <div className="w-64 h-64 border-2 border-dashed border-cinema-accent/60 rounded-xl relative flex items-center justify-center">
                                    <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-cinema-accent rounded-tl-md"></div>
                                    <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-cinema-accent rounded-tr-md"></div>
                                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-cinema-accent rounded-bl-md"></div>
                                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-cinema-accent rounded-br-md"></div>
                                    
                                    {/* Moving alignment laser beam */}
                                    <div className="w-full h-0.5 bg-cinema-accent/80 shadow-[0_0_10px_#d1eecc] absolute top-1/4 animate-[bounce_2s_infinite]"></div>
                                </div>
                                <div className="absolute bottom-4 left-0 right-0 text-center">
                                    <span className="px-3 py-1 bg-black/60 rounded-full text-[10px] font-mono tracking-widest text-cinema-accent uppercase">
                                        Back Camera Enabled
                                    </span>
                                </div>
                            </div>
                        )}

                        {!scannerActive && status === 'idle' && (
                            <div className="flex flex-col items-center justify-center text-center p-6 text-cinema-muted">
                                <Camera className="w-12 h-12 mb-4 opacity-30" />
                                <p className="text-xs">Scanner is sleeping</p>
                                <button 
                                    onClick={() => setScannerActive(true)}
                                    className="mt-4 px-4 py-2 bg-cinema-800 hover:bg-cinema-700 text-white text-xs font-bold uppercase rounded tracking-widest transition-all"
                                >
                                    Activate Camera
                                </button>
                            </div>
                        )}

                        {/* STATUS OVERLAY 1: VERIFIED / SUCCESS */}
                        {status === 'verified' && (
                            <div className="absolute inset-0 bg-emerald-950/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-200 z-20">
                                <span className="absolute top-4 right-4 bg-emerald-900 border border-emerald-700 text-emerald-300 font-mono text-[9px] px-2.5 py-1 tracking-widest rounded uppercase">
                                    Approved
                                </span>
                                <CheckCircle className="w-20 h-20 text-emerald-400 mb-4 animate-[bounce_0.6s_ease-out]" />
                                <h2 className="text-xl font-bold uppercase tracking-widest text-emerald-300 mb-1">Ticket Verified</h2>
                                <p className="text-sm text-white/90 mb-6 font-mono">Admission Granted</p>
                                
                                {ticketDetails && (
                                    <div className="w-full max-w-sm bg-black/40 border border-emerald-900/60 rounded p-4 text-left space-y-2.5">
                                        <div className="flex justify-between items-start border-b border-white/5 pb-2">
                                            <div>
                                                <span className="text-[9px] uppercase tracking-wider text-emerald-400/80 font-mono">Film Title</span>
                                                <h3 className="font-serif text-white font-medium line-clamp-1">{ticketDetails.filmTitle}</h3>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-[9px] uppercase tracking-wider text-emerald-400/80 font-mono">Seats</span>
                                                <div className="font-mono bg-emerald-500 text-black font-extrabold text-xs px-2.5 py-0.5 rounded uppercase tracking-wider">
                                                    {ticketDetails.seats} {ticketDetails.seats > 1 ? 'Tickets' : 'Ticket'}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4 text-xs">
                                            <div>
                                                <span className="text-[9px] uppercase tracking-wider text-emerald-400/80 font-mono block">Guest</span>
                                                <span className="font-medium text-white line-clamp-1">{ticketDetails.userName}</span>
                                            </div>
                                            <div>
                                                <span className="text-[9px] uppercase tracking-wider text-emerald-400/80 font-mono block">Ticket ID</span>
                                                <span className="font-mono text-white/70 text-[10px] truncate block">{ticketDetails.id.substring(0, 8)}...</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <button 
                                    onClick={handleScanAgain}
                                    className="mt-6 w-full max-w-sm justify-center bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3.5 font-bold text-sm uppercase tracking-widest rounded flex items-center gap-2 transition-colors shadow-lg shadow-emerald-950"
                                >
                                    <RefreshCw className="w-5 h-5" /> Next Guest
                                </button>
                                <p className="text-[10px] text-emerald-400/60 mt-3 font-mono uppercase tracking-widest">Auto-resuming in 3s...</p>
                            </div>
                        )}

                        {/* STATUS OVERLAY 2: ALREADY SCANNED / USED / WARNING */}
                        {status === 'already_scanned' && (
                            <div className="absolute inset-0 bg-yellow-950/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-200 z-20">
                                <span className="absolute top-4 right-4 bg-yellow-900 border border-yellow-700 text-yellow-300 font-mono text-[9px] px-2.5 py-1 tracking-widest rounded uppercase">
                                    Double-Scan Alert
                                </span>
                                <AlertTriangle className="w-20 h-20 text-yellow-400 mb-4 animate-[ping_1.5s_infinite_ease-out_1]" />
                                <h2 className="text-xl font-bold uppercase tracking-widest text-yellow-300 mb-1">Already Scanned</h2>
                                <p className="text-xs text-yellow-100/80 max-w-xs mb-6">This ticket was validated previously. Entry should be denied to prevent duplication.</p>
                                
                                {ticketDetails && (
                                    <div className="w-full max-w-sm bg-black/40 border border-yellow-900/60 rounded p-4 text-left space-y-2.5">
                                        <div className="flex justify-between items-start border-b border-white/5 pb-2">
                                            <div>
                                                <span className="text-[9px] uppercase tracking-wider text-yellow-400/80 font-mono">Film Title</span>
                                                <h3 className="font-serif text-white font-medium line-clamp-1">{ticketDetails.filmTitle}</h3>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-[9px] uppercase tracking-wider text-yellow-400/80 font-mono">Seats</span>
                                                <div className="font-mono bg-yellow-500 text-black font-extrabold text-xs px-2.5 py-0.5 rounded uppercase tracking-wider">
                                                    {ticketDetails.seats} {ticketDetails.seats > 1 ? 'Tickets' : 'Ticket'}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4 text-xs">
                                            <div>
                                                <span className="text-[9px] uppercase tracking-wider text-yellow-400/80 font-mono block">Guest Name</span>
                                                <span className="font-medium text-white line-clamp-1">{ticketDetails.userName}</span>
                                            </div>
                                            <div>
                                                <span className="text-[9px] uppercase tracking-wider text-yellow-400/80 font-mono block">Ticket ID</span>
                                                <span className="font-mono text-white/70 text-[10px] truncate block">{ticketDetails.id}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <button 
                                    onClick={handleScanAgain}
                                    className="mt-6 w-full max-w-sm justify-center bg-yellow-500 hover:bg-yellow-400 text-black px-6 py-3.5 font-bold text-sm uppercase tracking-widest rounded flex items-center gap-2 transition-colors shadow-lg shadow-yellow-950"
                                >
                                    <RefreshCw className="w-5 h-5" /> Reset and Scan Next
                                </button>
                            </div>
                        )}

                        {/* STATUS OVERLAY 3: INVALID / ERROR */}
                        {status === 'invalid' && (
                            <div className="absolute inset-0 bg-red-950/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-200 z-20">
                                <span className="absolute top-4 right-4 bg-red-900 border border-red-700 text-red-300 font-mono text-[9px] px-2.5 py-1 tracking-widest rounded uppercase">
                                    Failed QR
                                </span>
                                <XCircle className="w-20 h-20 text-red-400 mb-4" />
                                <h2 className="text-xl font-bold uppercase tracking-widest text-red-300 mb-1">Invalid Ticket QR</h2>
                                <p className="text-xs text-red-100 max-w-xs mb-6 font-mono leading-relaxed bg-black/30 p-3 rounded border border-red-900/40">
                                    {message}
                                </p>
                                
                                <p className="text-[10px] text-red-300/80 max-w-sm mb-6">
                                    Ensure the guest has zoomed into their PDF ticket on high brightness, and that they are not using a third party receipt URL.
                                </p>

                                <button 
                                    type="button"
                                    onClick={handleScanAgain}
                                    className="bg-white justify-center w-full max-w-sm hover:bg-gray-150 text-black px-6 py-3.5 font-bold text-sm uppercase tracking-widest rounded flex items-center gap-2 transition-colors"
                                >
                                    <RefreshCw className="w-5 h-5" /> Clear and Scan Again
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Stats footer & manual scan option */}
                    <div className="p-6 border-t border-cinema-800 bg-cinema-900">
                        {screeningStats ? (
                            <div className="mb-6 bg-cinema-950 border border-cinema-800 rounded p-4 space-y-4">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2 text-cinema-text">
                                        <Users className="w-4 h-4" />
                                        <span className="text-xs font-bold uppercase tracking-widest">Active Screening Stats</span>
                                    </div>
                                    <span className="font-mono text-xs text-cinema-muted uppercase">
                                        Room: {attendancePercentage}% Filled
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    {/* Horizontal detailed statistics progress bar */}
                                    <div className="w-full bg-cinema-900 h-2.5 rounded-full overflow-hidden border border-cinema-800">
                                        <div 
                                            className="bg-cinema-text h-full transition-all duration-550 ease-out rounded-full shadow-[0_0_10px_#d1eecc]" 
                                            style={{ width: `${attendancePercentage}%` }}
                                        ></div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono uppercase tracking-wider text-cinema-muted mt-2">
                                        <div className="bg-cinema-900 py-1.5 rounded border border-cinema-800/60">
                                            <span className="block text-white font-bold text-sm mb-0.5">{screeningStats.totalCheckedInSeats}</span>
                                            Total Attendance
                                        </div>
                                        <div className="bg-cinema-900 py-1.5 rounded border border-cinema-800/60">
                                            <span className="block text-white font-bold text-sm mb-0.5">{screeningStats.totalBookedSeats}</span>
                                            Tickets Sold
                                        </div>
                                        <div className="bg-cinema-900 py-1.5 rounded border border-cinema-800/60">
                                            <span className="block text-white font-bold text-sm mb-0.5">{screeningStats.totalSeats}</span>
                                            Total Seats
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="mb-6 text-center py-4 bg-cinema-950/60 border border-cinema-800 rounded text-[10px] font-mono tracking-widest uppercase text-cinema-muted">
                                Attendance stats load dynamically upon scan
                            </div>
                        )}

                        <form onSubmit={handleSimulateScan} className="space-y-2">
                            <label className="text-[10px] uppercase font-mono tracking-wider text-cinema-muted block">Manual Verification</label>
                            <div className="flex gap-2">
                                <input 
                                    type="text" 
                                    placeholder="Paste Booking ID (e.g. 8mYgX...)" 
                                    value={scannedData}
                                    onChange={(e) => setScannedData(e.target.value)}
                                    className="flex-1 bg-cinema-950 border border-cinema-800 text-white px-4 py-3 rounded outline-none focus:border-cinema-500 text-sm font-mono"
                                />
                                <button 
                                    disabled={status !== 'idle' || !scannedData.trim()}
                                    type="submit" 
                                    className="bg-cinema-text text-cinema-950 px-6 font-semibold uppercase tracking-widest text-xs rounded hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Verify Code
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Instructions card helpful tips */}
                <div className="bg-cinema-900/50 border border-cinema-800/60 p-5 rounded-lg text-xs tracking-wide space-y-3">
                    <h3 className="font-bold text-xs text-white uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-cinema-text" /> Gate Scanner Operations
                    </h3>
                    <ul className="list-disc list-inside space-y-1.5 text-cinema-muted font-mono text-[11px] leading-relaxed">
                        <li>The system employs camera's rear visual lens naturally for comfortable vertical scanning.</li>
                        <li>Ask user to present their full-resolution Ticket Confirmation PDF on their device.</li>
                        <li>Any double-scanning triggers an immediate alert with their original checked-in counts.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default TicketScanner;
