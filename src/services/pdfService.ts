// PDF Generation Service for invoices
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface InvoiceData {
  id: string;
  appointmentId: string;
  patientName: string;
  patientPhone?: string;
  doctorName: string;
  consultationFee: number;
  paymentId: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  appointmentDate: string;
  appointmentTime: string;
}

class PDFGenerationService {
  /**
   * Generate PDF from HTML element
   */
  async generatePDFFromElement(element: HTMLElement, filename: string = 'invoice.pdf'): Promise<Blob> {
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        height: element.scrollHeight,
        width: element.scrollWidth
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      return pdf.output('blob');
    } catch (error) {
      console.error('Error generating PDF from element:', error);
      throw new Error('Failed to generate PDF from element');
    }
  }

  /**
   * Generate PDF programmatically using jsPDF
   */
  generateInvoicePDF(invoiceData: InvoiceData): Blob {
    try {
      const pdf = new jsPDF();
      
      // Set colors
      const primaryColor = '#2563eb'; // Blue
      const textColor = '#374151'; // Gray
      const lightGrayColor = '#f9fafb';
      
      // Helper function to format currency
      const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR'
        }).format(amount);
      };

      // Helper function to format date
      const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      };

      // Header
      pdf.setFillColor(37, 99, 235); // Primary blue
      pdf.rect(0, 0, 210, 40, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(24);
      pdf.setFont('helvetica', 'bold');
      pdf.text('KBR HOSPITAL', 20, 20);
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Advanced Medical Care Center', 20, 28);
      pdf.text('123 Medical Center Dr, Health City, HC 12345', 20, 35);

      // Invoice title
      pdf.setTextColor(55, 65, 81);
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('INVOICE', 20, 60);

      // Invoice details box
      pdf.setFillColor(249, 250, 251);
      pdf.rect(20, 70, 170, 30, 'F');
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      // Left column
      pdf.text('Invoice Number:', 25, 80);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`INV-${invoiceData.id}`, 25, 87);
      
      pdf.setFont('helvetica', 'normal');
      pdf.text('Date Issued:', 25, 94);
      pdf.setFont('helvetica', 'bold');
      pdf.text(formatDate(invoiceData.createdAt), 25, 101);

      // Right column
      pdf.setFont('helvetica', 'normal');
      pdf.text('Payment ID:', 110, 80);
      pdf.setFont('helvetica', 'bold');
      pdf.text(invoiceData.paymentId, 110, 87);
      
      pdf.setFont('helvetica', 'normal');
      pdf.text('Payment Status:', 110, 94);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(34, 197, 94); // Green for paid status
      pdf.text(invoiceData.paymentStatus, 110, 101);

      // Patient details
      pdf.setTextColor(55, 65, 81);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      pdf.text('Patient Details', 20, 120);
      
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.text('Name:', 20, 130);
      pdf.setFont('helvetica', 'bold');
      pdf.text(invoiceData.patientName, 50, 130);
      
      pdf.setFont('helvetica', 'normal');
      pdf.text('Appointment ID:', 20, 137);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`#${invoiceData.appointmentId}`, 65, 137);

      if (invoiceData.patientPhone) {
        pdf.setFont('helvetica', 'normal');
        pdf.text('Phone:', 20, 144);
        pdf.setFont('helvetica', 'bold');
        pdf.text(invoiceData.patientPhone, 40, 144);
      }

      // Service details
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      pdf.text('Service Details', 20, 160);
      
      pdf.setFillColor(249, 250, 251);
      pdf.rect(20, 165, 170, 30, 'F');
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      pdf.text('Doctor:', 25, 175);
      pdf.setFont('helvetica', 'bold');
      pdf.text(invoiceData.doctorName, 45, 175);
      
      pdf.setFont('helvetica', 'normal');
      pdf.text('Service:', 25, 182);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Medical Consultation', 50, 182);
      
      pdf.setFont('helvetica', 'normal');
      pdf.text('Date:', 110, 175);
      pdf.setFont('helvetica', 'bold');
      pdf.text(formatDate(invoiceData.appointmentDate), 125, 175);
      
      pdf.setFont('helvetica', 'normal');
      pdf.text('Time:', 110, 182);
      pdf.setFont('helvetica', 'bold');
      pdf.text(invoiceData.appointmentTime, 125, 182);

      // Billing summary
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      pdf.text('Billing Summary', 20, 210);
      
      // Line items
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      let yPos = 220;
      
      // Consultation fee
      pdf.text('Consultation Fee', 20, yPos);
      pdf.text(formatCurrency(invoiceData.consultationFee), 150, yPos);
      
      yPos += 7;
      pdf.text('Platform Fee', 20, yPos);
      pdf.text('₹0.00', 150, yPos);
      
      yPos += 7;
      pdf.text('Taxes', 20, yPos);
      pdf.text('₹0.00', 150, yPos);
      
      // Total line
      yPos += 10;
      pdf.setDrawColor(200, 200, 200);
      pdf.line(20, yPos, 190, yPos);
      
      yPos += 8;
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text('Total Amount', 20, yPos);
      pdf.text(formatCurrency(invoiceData.consultationFee), 150, yPos);

      // Payment info
      yPos += 15;
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Paid via ${invoiceData.paymentMethod}`, 20, yPos);
      pdf.setTextColor(34, 197, 94);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`Amount Paid: ${formatCurrency(invoiceData.consultationFee)}`, 110, yPos);

      // Footer
      pdf.setTextColor(107, 114, 128);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      const footerY = 280;
      pdf.text('Thank you for choosing KBR Hospital for your medical needs.', 20, footerY);
      pdf.text('This is a computer-generated invoice and does not require a signature.', 20, footerY + 5);
      
      // Contact info in footer
      pdf.text('Contact: +91 9988776655 | Email: info@kbrhospital.com', 20, footerY + 12);

      return pdf.output('blob');
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error('Failed to generate invoice PDF');
    }
  }

  /**
   * Download PDF file
   */
  downloadPDF(pdfBlob: Blob, filename: string = 'invoice.pdf'): void {
    try {
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      throw new Error('Failed to download PDF');
    }
  }

  /**
   * Convert PDF blob to base64 for API uploads
   */
  blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]); // Remove data:application/pdf;base64, prefix
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /**
   * Create File object from blob for form data uploads
   */
  blobToFile(blob: Blob, filename: string): File {
    return new File([blob], filename, { type: 'application/pdf' });
  }
}

// Singleton instance
const pdfService = new PDFGenerationService();

export default pdfService;