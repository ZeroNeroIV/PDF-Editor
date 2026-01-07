// src/components/PdfViewer.tsx
import { useEffect, useCallback, useState, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { usePdfStore } from '../stores/pdfStore';
import debounce from 'debounce';

// Styles
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
).toString();

interface PdfViewerProps {
    fileData: Uint8Array;
}

function PdfViewer({ fileData }: PdfViewerProps) {
    const { scale, pageNumber, numPages, setNumPages, setPageNumber } = usePdfStore();
    const [error, setError] = useState<string | null>(null);

    // Refs
    const pageRefs = useRef<{ [key: number]: HTMLDivElement | null; }>({});
    const observer = useRef<IntersectionObserver | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null); // Ref for the scrollable area

    useEffect(() => {
        setPageNumber(1);
        setError(null);
    }, [fileData, setPageNumber]);

    // Intersection Observer Logic
    useEffect(() => {
        if (numPages <= 0) return;

        if (observer.current) {
            observer.current.disconnect();
        }

        const debouncedSetPageNumber = debounce((page: number) => {
            setPageNumber(page);
        }, 150);

        observer.current = new IntersectionObserver(
            (entries) => {
                let mostVisiblePage = 1;
                let maxVisibleArea = 0;

                entries.forEach((entry) => {
                    const page = parseInt(entry.target.getAttribute('data-page-number') || '1');
                    const intersectionRect = entry.intersectionRect;
                    const visibleArea = intersectionRect.width * intersectionRect.height;

                    if (visibleArea > maxVisibleArea) {
                        maxVisibleArea = visibleArea;
                        mostVisiblePage = page;
                    } else if (visibleArea === maxVisibleArea && page > mostVisiblePage) {
                        mostVisiblePage = page;
                    }
                });

                if (maxVisibleArea > 0) {
                    debouncedSetPageNumber(mostVisiblePage);
                }
            },
            {
                // Important: Use the scroll container as the root for detection
                root: scrollContainerRef.current,
                threshold: [0, 0.1, 0.5, 1.0],
                rootMargin: '-10% 0px -10% 0px', // Helps trigger updates slightly before page fully leaves
            }
        );

        Object.values(pageRefs.current).forEach((pageRef) => {
            if (pageRef && observer.current) {
                observer.current.observe(pageRef);
            }
        });

        return () => {
            if (observer.current) observer.current.disconnect();
            debouncedSetPageNumber.clear();
        };
    }, [numPages, setPageNumber]);

    const setPageRef = useCallback((index: number) => (element: HTMLDivElement | null) => {
        if (element) {
            pageRefs.current[index] = element;
            if (observer.current) observer.current.observe(element);
        } else {
            delete pageRefs.current[index];
        }
    }, []);

    const onDocumentLoadSuccess = useCallback(({ numPages }: PDFDocumentProxy): void => {
        setNumPages(numPages);
        setError(null);
    }, [setNumPages]);

    const onDocumentLoadError = useCallback((error: Error): void => {
        console.error("Error loading PDF document:", error);
        setError(error.message || "Error loading PDF");
    }, []);

    // Blob URL handling
    const [fileUrl, setFileUrl] = useState<string | null>(null);
    useEffect(() => {
        if (fileUrl) URL.revokeObjectURL(fileUrl);
        const uint8Array = new Uint8Array(fileData.length);
        uint8Array.set(fileData);
        const fileBlob = new Blob([uint8Array], { type: 'application/pdf' });
        const newFileUrl = URL.createObjectURL(fileBlob);
        setFileUrl(newFileUrl);
        return () => URL.revokeObjectURL(newFileUrl);
    }, [fileData]);

    if (error) {
        return (
            <section className="flex justify-center items-center h-full bg-gray-100 text-red-500">
                Error: {error}
            </section>
        );
    }

    if (!fileUrl) {
        return (
            <section className="flex justify-center items-center h-full bg-gray-100">
                Loading PDF...
            </section>
        );
    }

    return (
        <section
            className="w-full h-full bg-gray-100 flex flex-col relative"
        >
            {/* Scrollable Container */}
            <section
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto w-full relative"
            >
                <section className="flex flex-col items-center py-8 min-h-full">
                    <Document
                        file={fileUrl}
                        onLoadSuccess={onDocumentLoadSuccess}
                        onLoadError={onDocumentLoadError}
                        loading={<section className="p-10">Loading PDF...</section>}
                        error={<section className="p-10 text-red-500">Failed to load PDF</section>}
                    >
                        {Array.from(new Array(numPages), (_, index) => (
                            <section
                                key={`page_${index + 1}`}
                                ref={setPageRef(index + 1)}
                                data-page-number={index + 1}
                                className="mb-6" // Spacing between pages
                            >
                                <Page
                                    // BORDERS AND SHADOWS APPLIED HERE
                                    className="shadow-lg border border-gray-300 bg-white"
                                    pageNumber={index + 1}
                                    scale={scale}
                                    renderTextLayer={true}
                                    renderAnnotationLayer={true}
                                />
                            </section>
                        ))}
                    </Document>
                </section>
            </section>
        </section>
    );
}

export default PdfViewer;