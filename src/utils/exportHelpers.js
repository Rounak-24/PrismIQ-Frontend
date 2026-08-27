import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';

const colorCache = {};

function oklchToRgb(oklchString) {
  if (colorCache[oklchString]) {
    return colorCache[oklchString];
  }
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = oklchString;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const res = `rgba(${r}, ${g}, ${b}, ${a / 255})`;
    colorCache[oklchString] = res;
    return res;
  } catch (e) {
    return 'rgba(255,255,255,0)';
  }
}

function translateOklchColorInString(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/(oklch|oklab)\([^\)]+\)/g, (match) => {
    return oklchToRgb(match);
  });
}

function createGetComputedStyleProxy(originalGetComputedStyle, winContext) {
  return function (el, pseudoElt) {
    const style = originalGetComputedStyle.call(winContext, el, pseudoElt);
    return new Proxy(style, {
      get(target, prop) {
        const value = target[prop];
        if (typeof value === 'string' && (value.includes('oklch') || value.includes('oklab'))) {
          return translateOklchColorInString(value);
        }
        if (typeof value === 'function' && prop === 'getPropertyValue') {
          return function(propertyName) {
            const rawVal = target.getPropertyValue(propertyName);
            if (typeof rawVal === 'string' && (rawVal.includes('oklch') || rawVal.includes('oklab'))) {
              return translateOklchColorInString(rawVal);
            }
            return rawVal;
          };
        }
        return value;
      }
    });
  };
}

export const exportToCSV = (data, filename = 'export.csv') => {
  try {
    if (!data || !data.length) {
      toast.error('No data available to export');
      return;
    }

    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','), // header row
      ...data.map((row) =>
        headers
          .map((fieldName) => {
            const value = row[fieldName] ?? '';
            const escaped = ('' + value).replace(/"/g, '""');
            return escaped.includes(',') || escaped.includes('\n') || escaped.includes('"')
              ? `"${escaped}"`
              : escaped;
          })
          .join(',')
      ),
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV downloaded successfully');
  } catch (error) {
    console.error('CSV export error', error);
    toast.error('Failed to export CSV');
  }
};

export const exportToExcel = (data, filename = 'export.csv') => {
  exportToCSV(data, filename.endsWith('.xls') || filename.endsWith('.xlsx') ? filename : `${filename}.csv`);
};

export const exportToPNG = async (elementId, filename = 'dashboard.png') => {
  const toastId = toast.loading('Generating image...');
  
  const originalGetComputedStyle = window.getComputedStyle;
  window.getComputedStyle = createGetComputedStyleProxy(originalGetComputedStyle, window);

  try {
    const element = document.getElementById(elementId);
    if (!element) {
      toast.error('Target view element not found', { id: toastId });
      return;
    }

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#f8fafc',
      onclone: (clonedDoc) => {
        try {
          const hostStyles = window.getComputedStyle(document.documentElement);
          const clonedRoot = clonedDoc.documentElement;
          for (let i = 0; i < hostStyles.length; i++) {
            const propertyName = hostStyles[i];
            if (propertyName.startsWith('--')) {
              clonedRoot.style.setProperty(propertyName, hostStyles.getPropertyValue(propertyName));
            }
          }
        } catch (e) {}

        try {
          const clonedWindow = clonedDoc.defaultView;
          if (clonedWindow) {
            clonedWindow.getComputedStyle = createGetComputedStyleProxy(clonedWindow.getComputedStyle, clonedWindow);
          }
        } catch (e) {}
      }
    });

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
    toast.success('Image exported successfully', { id: toastId });
  } catch (error) {
    console.error('PNG export error', error);
    toast.error('Failed to export image', { id: toastId });
  } finally {
    window.getComputedStyle = originalGetComputedStyle;
  }
};

export const exportToPDF = async (elementId, filename = 'dashboard.pdf') => {
  const toastId = toast.loading('Generating PDF...');

  const originalGetComputedStyle = window.getComputedStyle;
  window.getComputedStyle = createGetComputedStyleProxy(originalGetComputedStyle, window);

  try {
    const element = document.getElementById(elementId);
    if (!element) {
      toast.error('Target view element not found', { id: toastId });
      return;
    }

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#f8fafc',
      onclone: (clonedDoc) => {
        try {
          const hostStyles = window.getComputedStyle(document.documentElement);
          const clonedRoot = clonedDoc.documentElement;
          for (let i = 0; i < hostStyles.length; i++) {
            const propertyName = hostStyles[i];
            if (propertyName.startsWith('--')) {
              clonedRoot.style.setProperty(propertyName, hostStyles.getPropertyValue(propertyName));
            }
          }
        } catch (e) {}

        try {
          const clonedWindow = clonedDoc.defaultView;
          if (clonedWindow) {
            clonedWindow.getComputedStyle = createGetComputedStyleProxy(clonedWindow.getComputedStyle, clonedWindow);
          }
        } catch (e) {}
      }
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgWidth = 210;
    const pageHeight = 297;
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

    pdf.save(filename);
    toast.success('PDF exported successfully', { id: toastId });
  } catch (error) {
    console.error('PDF export error', error);
    toast.error('Failed to export PDF', { id: toastId });
  } finally {
    window.getComputedStyle = originalGetComputedStyle;
  }
};
