import type { Transaction } from '../types';
import { TransactionType } from '../types';

declare const jspdf: any;
declare const XLSX: any;

const generatePdf = (transactions: Transaction[], title: string) => {
  const { jsPDF } = jspdf;
  const doc = new jsPDF();
  
  doc.text(title, 14, 20);

  const tableColumn = ["Date", "Description", "Type", "Amount"];
  const tableRows: (string | number)[][] = [];

  transactions.forEach(tx => {
    const txData = [
      new Date(tx.date).toLocaleDateString(),
      tx.description,
      tx.type,
      tx.amount.toFixed(2)
    ];
    tableRows.push(txData);
  });
  
  const totalIncome = transactions.filter(t => t.type === TransactionType.INCOME).reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === TransactionType.EXPENSE).reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;

  tableRows.push(['', '', 'Total Income:', totalIncome.toFixed(2)]);
  tableRows.push(['', '', 'Total Expense:', totalExpense.toFixed(2)]);
  tableRows.push(['', '', 'Balance:', balance.toFixed(2)]);
  
  doc.autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 25,
    headStyles: { fillColor: [45, 104, 255] }
  });

  doc.save(`${title.replace(/\s+/g, '_')}_Report.pdf`);
};

const generateXlsx = (transactions: Transaction[], title: string) => {
    const worksheetData = transactions.map(tx => ({
        Date: new Date(tx.date).toLocaleDateString(),
        Description: tx.description,
        Type: tx.type,
        Amount: tx.amount
    }));

    const totalIncome = transactions.filter(t => t.type === TransactionType.INCOME).reduce((acc, t) => acc + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === TransactionType.EXPENSE).reduce((acc, t) => acc + t.amount, 0);
    const balance = totalIncome - totalExpense;

    worksheetData.push({} as any); // Spacer
    worksheetData.push({ Date: 'Total Income', Amount: totalIncome } as any);
    worksheetData.push({ Date: 'Total Expense', Amount: totalExpense } as any);
    worksheetData.push({ Date: 'Balance', Amount: balance } as any);

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");
    XLSX.writeFile(workbook, `${title.replace(/\s+/g, '_')}_Report.xlsx`);
};

export const reportService = {
  generatePdf,
  generateXlsx,
};