import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { STATUS_LABELS, type AdminAlumniFull } from '../types/alumni';

export function exportAlumniToExcel(alumniList: AdminAlumniFull[]): void {
  const rows = alumniList.map((a, idx) => ({
    No: idx + 1,
    'ID Alumni': a.alumniCode,
    'Nama Lengkap': a.fullName,
    'Tahun Lulus Pondok': a.graduationYear,
    'Tanggal Lahir': a.privateData?.birthDate || '-',
    'Alamat Lengkap': a.privateData?.address || '-',
    'Nomor WhatsApp': a.privateData?.whatsapp || '-',
    'Pendidikan Terakhir': a.lastEducation,
    'Program Studi': a.major || '-',
    'Perguruan Tinggi': a.university || '-',
    'Tahun Masuk PT': a.universityEntryYear || '-',
    'Tahun Lulus PT': a.universityGradYear || '-',
    'Pekerjaan Saat Ini': a.currentJob || '-',
    'Publikasi Profil': a.isPublished ? 'Disetujui' : 'Privat',
    'Status Verifikasi': STATUS_LABELS[a.verificationStatus],
    'Catatan Admin': a.verificationNote || '-',
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 5 },
    { wch: 18 },
    { wch: 28 },
    { wch: 18 },
    { wch: 14 },
    { wch: 34 },
    { wch: 18 },
    { wch: 22 },
    { wch: 24 },
    { wch: 30 },
    { wch: 14 },
    { wch: 14 },
    { wch: 24 },
    { wch: 16 },
    { wch: 16 },
    { wch: 28 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Database Alumni');

  const dateStamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `Database-Alumni-Miftahul-Ihsan-${dateStamp}.xlsx`);
}

export function exportAlumniToPdf(alumniList: AdminAlumniFull[]): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  doc.setFillColor(11, 61, 46);
  doc.rect(0, 0, 297, 26, 'F');

  doc.setTextColor(223, 192, 107);
  doc.setFontSize(9);
  doc.text('LAPORAN RESMI DATABASE ALUMNI', 14, 10);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('Pondok Pesantren Miftahul Ihsan', 14, 19);

  doc.setTextColor(235, 240, 236);
  doc.setFontSize(9);
  const printDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  doc.text(`Dicetak: ${printDate}  |  Total Data: ${alumniList.length} Alumni`, 283, 19, {
    align: 'right',
  });

  const body = alumniList.map((a, idx) => [
    String(idx + 1),
    a.alumniCode,
    a.fullName,
    String(a.graduationYear),
    a.lastEducation,
    a.major || '-',
    a.university || '-',
    a.universityEntryYear && a.universityGradYear
      ? `${a.universityEntryYear}-${a.universityGradYear}`
      : a.universityEntryYear
        ? `${a.universityEntryYear}`
        : '-',
    a.privateData?.whatsapp || '-',
    STATUS_LABELS[a.verificationStatus],
  ]);

  autoTable(doc, {
    startY: 32,
    head: [
      [
        'No',
        'ID Alumni',
        'Nama Lengkap',
        'Lulus',
        'Pendidikan',
        'Program Studi',
        'Perguruan Tinggi',
        'Masuk-Lulus PT',
        'WhatsApp',
        'Status',
      ],
    ],
    body,
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [20, 32, 27],
    },
    headStyles: {
      fillColor: [11, 61, 46],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 247, 243],
    },
    margin: { left: 14, right: 14 },
  });

  const dateStamp = new Date().toISOString().slice(0, 10);
  doc.save(`Laporan-Alumni-Miftahul-Ihsan-${dateStamp}.pdf`);
}
