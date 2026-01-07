import { open } from '@tauri-apps/plugin-dialog';
import { readFile } from '@tauri-apps/plugin-fs';

interface OpenFileButtonProps {
    onFileSelect: (fileData: Uint8Array) => void;
}

function OpenFileButton({ onFileSelect }: OpenFileButtonProps) {
    async function handleOpen() {
        console.log("Inside handleOpen() function...");
        try {
            // 1. Open the native file dialog
            const selectedPath = await open({
                multiple: false, // User can only select one file
                directory: false, // User cannot select folders
                filters: [{
                    name: 'PDF Files',
                    extensions: ['pdf']
                }]
            });

            // If the user cancelled the dialog, selectedPath will be null
            if (selectedPath) {
                console.log('User selected:', selectedPath);

                // 2. Read the file (using the FS plugin you set up earlier)
                // Note: For PDFs, we usually read as binary (Uint8Array), not text
                const fileContents: Uint8Array = await readFile(selectedPath);
                console.log('File loaded. Bytes:', fileContents.length);

                // Verify the file starts with PDF header
                if (fileContents.length < 4) {
                    throw new Error("File too small to be a valid PDF");
                }

                const header = String.fromCharCode(...fileContents.slice(0, 4));
                console.log('File header:', header);
                if (!header.startsWith('%PDF')) {
                    throw new Error("File does not appear to be a valid PDF");
                }

                // Pass fileContents to the parent App component
                onFileSelect(fileContents);
            }
        } catch (err) {
            console.error('Error opening file:', err);
            alert(`Error opening file: ${err}`);
        }
    }

    return (
        <div>
            <button onClick={handleOpen}>+</button>
        </div>
    );
}

export default OpenFileButton;