// src/components/PdfControls.tsx
import { usePdfStore } from '../stores/pdfStore';

function PdfControls() {
    const {
        scale, pageNumber, numPages,
        zoomIn, zoomOut
    } = usePdfStore();

    return (
        <section style={styles.toolbar}>
            {/* Zoom Controls */}
            <section style={styles.group}>
                <button onClick={zoomOut}>-</button>
                <article style={styles.label}>{Math.round(scale * 100)}%</article>
                <button onClick={zoomIn}>+</button>
            </section>

            {/* Page Navigation */}
            <section style={styles.group}>
                <article style={styles.label}>
                    {pageNumber} / {numPages || '--'}
                </article>
            </section>
        </section>
    );
}

// Basic styling object (could be replaced with Tailwind)
const styles: { [key: string]: React.CSSProperties; } = {
    toolbar: {
        position: 'sticky',
        top: 0,
        zIndex: 10,
        display: 'flex',
        gap: '20px',
        padding: '10px',
        background: '#333',
        color: 'white',
        justifyContent: 'center',
        alignItems: 'center',
    },
    group: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    label: {
        minWidth: '50px',
        textAlign: 'center',
    }
};

export default PdfControls;