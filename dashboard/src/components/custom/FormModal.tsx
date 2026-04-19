import React, { ReactNode } from 'react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode; // Allows passing any JSX content
    size?: 'sm' | 'md' | 'lg'; // Optional: control modal width
}

const FormModal: React.FC<ModalProps> = ({
                                         isOpen,
                                         onClose,
                                         title,
                                         children,
                                         size = 'md'
                                     }) => {
    if (!isOpen) return null;

    // Mapping size prop to Tailwind classes
    const sizeClasses = {
        sm: 'max-w-sm',
        md: 'max-w-lg',
        lg: 'max-w-2xl'
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-opacity">
            <div
                className={`relative w-full ${sizeClasses[size]} rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark animate-fade-in`}
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-stroke py-4 px-6 dark:border-strokedark">
                    <h3 className="font-medium text-black dark:text-white">
                        {title}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-2xl text-body hover:text-primary dark:hover:text-white"
                        aria-label="Close Modal"
                    >
                        ×
                    </button>
                </div>

                {/* Body */}
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default FormModal;