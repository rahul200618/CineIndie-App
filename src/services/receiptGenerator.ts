import jsPDF from 'jspdf';

interface ReceiptData {
  transactionId: string;
  date: string;
  amount: number;
  currency: string;
  name: string;
  email: string;
  description: string;
  isTaxDeductible?: boolean;
}

export const generateReceipt = (data: ReceiptData) => {
  const doc = new jsPDF();
  const marginLeft = 20;
  let yPos = 20;

  // Header
  doc.setFontSize(24);
  doc.setTextColor(220, 38, 38); // Red color for branding (similar to cinema-accent)
  doc.text('INDIE CINEMA', marginLeft, yPos);
  
  yPos += 10;
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Independent Film Support Platform', marginLeft, yPos);
  doc.text('contact@indiecinema.org', marginLeft, yPos + 5);

  // Receipt Title
  yPos += 20;
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text('DONATION RECEIPT', marginLeft, yPos);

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

  addDetailRow('Receipt No:', data.transactionId);
  addDetailRow('Date:', new Date(data.date).toLocaleDateString() + ' ' + new Date(data.date).toLocaleTimeString());
  addDetailRow('Name:', data.name || 'Anonymous Donor');
  if (data.email) {
    addDetailRow('Email:', data.email);
  }
  
  yPos += 5;
  doc.line(marginLeft, yPos, 190, yPos); // Horizontal line
  yPos += 10;

  addDetailRow('Description:', data.description);
  
  // Amount
  yPos += 10;
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text('Total Amount:', marginLeft, yPos);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(220, 38, 38);
  doc.text(`₹${data.amount.toLocaleString()}`, marginLeft + 40, yPos);
  doc.setFont(undefined, 'normal');

  yPos += 15;
  doc.line(marginLeft, yPos, 190, yPos); // Horizontal line

  // Footer / Tax info
  yPos += 15;
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  if (data.isTaxDeductible) {
    doc.text('This donation is eligible for tax deduction under Section 80G.', marginLeft, yPos);
    yPos += 6;
    doc.text('Tax Registration No: IND-80G-12345678', marginLeft, yPos);
  } else {
    doc.text('Thank you for supporting independent cinema!', marginLeft, yPos);
  }

  yPos += 15;
  doc.setFontSize(9);
  doc.text('This is a computer generated receipt and does not require a physical signature.', marginLeft, yPos);

  // Save the PDF
  doc.save(`Receipt_${data.transactionId}.pdf`);
};
