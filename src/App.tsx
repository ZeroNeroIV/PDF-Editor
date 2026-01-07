// src/App.tsx
import { useState } from 'react';

import PdfViewer from './components/PdfViewer';
import PdfControls from './components/PdfControls';
import OpenFileButton from './components/OpenFileButton.tsx';

function App() {
  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);

  const handleFileSelect = (fileData: Uint8Array) => {
    setPdfData(fileData);
  };

  return (
    <section className="app-container" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Top Bar */}
      <section style={{ padding: '10px', borderBottom: '1px solid #ccc', flexShrink: 0 }}>
        <OpenFileButton onFileSelect={handleFileSelect} />
      </section>

      {/* Viewer Area */}
      {pdfData ? (
        <>
          <section style={{ flexShrink: 0 }}>
            <PdfControls />
          </section>
          <section style={{ overflow: 'auto', flex: 1, minHeight: 0 }}>
            <PdfViewer fileData={pdfData} />
          </section>
        </>
      ) : (
        <section style={{ padding: '20px', textAlign: 'center' }}>
          <p>Please select a PDF file to view.</p>
        </section>
      )}
    </section>
  );
}

export default App;