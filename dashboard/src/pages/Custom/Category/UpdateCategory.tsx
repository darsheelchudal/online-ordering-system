import {useNavigate, useParams} from "react-router";
import Button from "../../../components/ui/button/Button.tsx";
import React, {useEffect, useRef, useState} from "react";
import {CategoryType} from "../../../types/category.ts";
import {toast} from "react-hot-toast";
import {getDashboardAssetUrl} from "../../../utils/asset.ts";

const UpdateCategory = () => {
    const params = useParams();
    const category_id: number = Number(params.id);

    const navigate = useNavigate();

    const [category, setCategory] = useState<CategoryType>();

    const [submitting, setSubmitting] = useState(false);

    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);


    useEffect(() => {
        fetch(`http://localhost:8000/api/category/${category_id}`)
            .then((response) => response.json())
            .then((data) => {
                setCategory(data);
                if (data.image_url) {
                    setPreviewImage(getDashboardAssetUrl(data.image_url))
                }
            })
            .catch((err) => console.log((err as Error).message));


    }, []);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name, value} = e.target;


        setCategory((prevState) => {
            if (!prevState) {
                return prevState;
            }

            return {...prevState, [name]: value};
        })
    }


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);

        if (!category) {
            return;
        }

        const formData = new FormData();
        formData.append("name", category.name);
        formData.append("description", category.description);

        if (selectedFile) {
            formData.append("category_image", selectedFile);
        }


        try {
            const response = await fetch(`http://localhost:8000/api/category/${category_id}`, {
                method: "PATCH",
                body: formData
            })

            if (response.ok) {
                toast.success("Category Updated Successfully");
                navigate("/category");
            } else {
                toast.error("Category update failed. ");
            }
        } catch (err) {
            console.log((err as Error).message);
        } finally {
            setSubmitting(false);
        }
    }


    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file: File | undefined = e.target.files?.[0];

        if (file) {
            const url: string = URL.createObjectURL(file);

            setPreviewImage(url);
            setSelectedFile(file);
        }
    }

    const handleRemoveImage = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        e.preventDefault();

        setPreviewImage(null);
        setSelectedFile(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <>
            <div className="mx-auto max-w-270">

                {/* Header */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-title-md2 font-semibold text-black dark:text-white">
                        Update Category
                    </h2>
                    <button className="text-primary hover:underline" onClick={() => navigate(-1)}>
                        &larr; Back to List
                    </button>
                </div>

                {/* Form Card */}
                <div
                    className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">

                    <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
                        <h3 className="font-medium text-black dark:text-white">
                            Category Information
                        </h3>
                    </div>

                    <form className="p-6.5" onSubmit={handleSubmit}>

                        {/* Name + Price + Stock */}
                        <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">

                            <div className="w-full xl:w-1/2">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Category Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none focus:border-primary"
                                    value={category?.name}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="w-full xl:w-1/4">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Description
                                </label>
                                <input
                                    type="text"
                                    name="description"
                                    className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none focus:border-primary"
                                    value={category?.description}
                                    onChange={handleChange}
                                />
                            </div>


                        </div>

                        <div className="mb-6">
                            {/* Container must be relative for the absolute button to work */}
                            <div className="relative flex items-center justify-center w-full">

                                {/* Remove Button - Only shows when an image exists */}
                                {previewImage && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="absolute top-4 right-4 z-20 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 shadow-lg transition-all focus:outline-none"
                                        aria-label="Remove image"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="20"
                                            height="20"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M6 18L18 6M6 6l12 12"
                                            />
                                        </svg>
                                    </button>
                                )}

                                <label
                                    htmlFor="dropzone-file"
                                    className="flex flex-col items-center justify-center w-full h-64 bg-neutral-secondary-medium border border-dashed border-default-strong rounded-base cursor-pointer hover:bg-neutral-tertiary-medium overflow-hidden transition-colors"
                                >
                                    {previewImage ? (
                                        <img
                                            src={previewImage}
                                            alt="Preview"
                                            className="h-full w-full object-contain rounded-base p-2"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-body pt-5 pb-6">
                                            <svg
                                                className="w-8 h-8 mb-4"
                                                aria-hidden="true"
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="24"
                                                height="24"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    stroke="currentColor"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M15 17h3a3 3 0 0 0 0-6h-.025a5.56 5.56 0 0 0 .025-.5A5.5 5.5 0 0 0 7.207 9.021C7.137 9.017 7.071 9 7 9a4 4 0 1 0 0 8h2.167M12 19v-9m0 0-2 2m2-2 2 2"
                                                />
                                            </svg>
                                            <p className="mb-2 text-sm text-center">
                                                <span className="font-semibold">Click to upload</span> or drag and drop
                                            </p>
                                            <p className="text-xs text-center text-gray-500">
                                                SVG, PNG, JPG or GIF (MAX. 800x400px)
                                            </p>
                                        </div>
                                    )}

                                    <input
                                        ref={fileInputRef}
                                        id="dropzone-file"
                                        type="file"
                                        className="hidden"
                                        onChange={handleFileChange}
                                        accept="image/*"
                                    />
                                </label>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-end gap-4.5">
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="flex justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:shadow-1"
                            >
                                Cancel
                            </button>

                            <Button
                                variant="primary"
                                className="flex justify-center rounded bg-primary py-2 px-6 font-medium text-gray hover:bg-opacity-90"
                            >
                                {submitting ? "Updating..." : "Update Category"}
                            </Button>
                        </div>

                    </form>
                </div>
            </div>

        </>
    )
}
export default UpdateCategory
