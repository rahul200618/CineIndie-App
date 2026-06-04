import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { IScreening } from '../types';

interface TicketData {
  transactionId: string;
  date: string;
  amount: number;
  name: string;
  email: string;
  screening: IScreening;
  seats: number;
}

export const generateTicket = async (data: TicketData) => {
  const doc = new jsPDF();
  const marginLeft = 20;
  let yPos = 20;

  // Header
  doc.setFontSize(24);
  doc.setTextColor(220, 38, 38); 
  doc.text('INDIE CINEMA TICKET', marginLeft, yPos);
  
  yPos += 10;
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Your Access to Independent Cinema', marginLeft, yPos);

  // Film Title
  yPos += 20;
  doc.setFontSize(20);
  doc.setTextColor(0, 0, 0);
  doc.text(data.screening.filmTitle, marginLeft, yPos);

  // Details
  yPos += 15;
  doc.setFontSize(12);
  
  const addDetailRow = (label: string, value: string) => {
    doc.setTextColor(100, 100, 100);
    doc.text(label, marginLeft, yPos);
    doc.setTextColor(0, 0, 0);
    doc.text(value, marginLeft + 40, yPos);
    yPos += 10;
  };

  addDetailRow('Booking ID:', data.transactionId);
  addDetailRow('Date & Time:', `${new Date(data.screening.date).toLocaleDateString()} at ${data.screening.city ? data.screening.city : 'N/A'}`);
  addDetailRow('Venue:', `${data.screening.venue}, ${data.screening.city}`);
  addDetailRow('Attendee:', data.name || 'Cinema Lover');
  addDetailRow('Seats:', data.seats.toString());
  
  yPos += 5;
  doc.line(marginLeft, yPos, 190, yPos); 
  yPos += 10;

  // Amount
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text('Total Paid:', marginLeft, yPos);
  doc.setFont(undefined, 'bold');
  doc.text(`₹${data.amount.toLocaleString()}`, marginLeft + 40, yPos);
  doc.setFont(undefined, 'normal');

  // Add QR Code
  try {
      const qrDataStr = JSON.stringify({
          transactionId: data.transactionId,
          filmTitle: data.screening.filmTitle,
          date: data.screening.date,
          seats: data.seats
      });
      const qrDataUrl = await QRCode.toDataURL(qrDataStr, { margin: 1 });
      doc.addImage(qrDataUrl, 'PNG', 140, yPos - 20, 40, 40);
  } catch (err) {
      console.error("Could not generate QR code for PDF wrapper", err);
  }

  yPos += 25;
  doc.line(marginLeft, yPos, 190, yPos); 

  // Footer / Instructions
  yPos += 15;
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Instructions:', marginLeft, yPos);
  yPos += 6;
  doc.text('- Please present this ticket (digital or printed) at the entrance.', marginLeft, yPos);
  yPos += 6;
  doc.text('- Arrive at least 15 minutes before showtime.', marginLeft, yPos);
  yPos += 6;
  doc.text('- Outside food and beverages are not permitted.', marginLeft, yPos);

  // Save the PDF
  doc.save(`Ticket_${data.screening.filmTitle.replace(/\s+/g, '_')}_${data.transactionId}.pdf`);
};
