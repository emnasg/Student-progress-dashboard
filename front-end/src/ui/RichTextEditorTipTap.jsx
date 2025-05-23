// import './tiptap.css';
import "../index.css";
import React from 'react'
import { Color } from '@tiptap/extension-color'
import ListItem from '@tiptap/extension-list-item'
import TextStyle from '@tiptap/extension-text-style'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBold, faItalic, faStrikethrough, faImage, faListUl, faListOl, faCode, faMinus, faLevelDownAlt, faUndo, faRedo } from '@fortawesome/free-solid-svg-icons';

const insertImage = (file, editor) => {
    const reader = new FileReader()
    reader.onload = () => {
        const base64 = reader.result
        editor.chain().focus().setImage({ src: base64 }).run()
    }
    reader.readAsDataURL(file)
}

const MenuBar = ({ editor }) => {

    if (!editor) {
        return null
    }

    return (
        <div className="control-group">
            <div className="button-group">


                <div className="relative group inline-block">
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().toggleBold().run()}
                        disabled={!editor.can().chain().focus().toggleBold().run()}
                        className={`p-2 rounded border ${editor.isActive('bold') ? 'bg-gray-200 text-black' : 'text-gray-700'
                            }`}
                    >
                        <FontAwesomeIcon icon={faBold} />
                    </button>

                    {/* Tooltip */}
                    <div className="absolute left-1/2 -translate-x-1/2 w-max px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        Bold
                    </div>
                </div>

                <div className="relative group inline-block">
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                        disabled={!editor.can().chain().focus().toggleItalic().run()}
                        className={`p-2 rounded border ${editor.isActive('italic') ? 'bg-gray-200 text-black' : 'text-gray-700'
                            }`}
                    >
                        <FontAwesomeIcon icon={faItalic} />
                    </button>

                    {/* Tooltip (no mt-2, very close to button) */}
                    <div className="absolute left-1/2 -translate-x-1/2 w-max px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        Italic
                    </div>
                </div>

                <div className="relative group inline-block">
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().toggleStrike().run()}
                        disabled={!editor.can().chain().focus().toggleStrike().run()}
                        className={`p-2 rounded border ${editor.isActive('strike') ? 'bg-gray-200 text-black' : 'text-gray-700'
                            }`}
                    >
                        <FontAwesomeIcon icon={faStrikethrough} />
                    </button>

                    {/* Tooltip */}
                    <div className="absolute left-1/2 -translate-x-1/2 w-max px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        Strikethrough
                    </div>
                </div>

                {/* <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    disabled={
                        !editor.can()
                            .chain()
                            .focus()
                            .toggleBold()
                            .run()
                    }
                    className={editor.isActive('bold') ? 'is-active' : ''}
                >
                    Bold
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    disabled={
                        !editor.can()
                            .chain()
                            .focus()
                            .toggleItalic()
                            .run()
                    }
                    className={editor.isActive('italic') ? 'is-active' : ''}
                >
                    Italic
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                    disabled={
                        !editor.can()
                            .chain()
                            .focus()
                            .toggleStrike()
                            .run()
                    }
                    className={editor.isActive('strike') ? 'is-active' : ''}
                >
                    Strike
                </button> */}
                {/* <button
                    type="button"
                    onClick={() => editor.chain().focus().setParagraph().run()}
                    className={editor.isActive('paragraph') ? 'is-active' : ''}
                >
                    Paragraph
                </button> */}
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                    className={editor.isActive('heading', { level: 1 }) ? 'is-active' : ''}
                >
                    H1
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    className={editor.isActive('heading', { level: 2 }) ? 'is-active' : ''}
                >
                    H2
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                    className={editor.isActive('heading', { level: 3 }) ? 'is-active' : ''}
                >
                    H3
                </button>
                {/* <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
                    className={editor.isActive('heading', { level: 4 }) ? 'is-active' : ''}
                >
                    H4
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 5 }).run()}
                    className={editor.isActive('heading', { level: 5 }) ? 'is-active' : ''}
                >
                    H5
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 6 }).run()}
                    className={editor.isActive('heading', { level: 6 }) ? 'is-active' : ''}
                >
                    H6
                </button> */}
                {/* <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={editor.isActive('bulletList') ? 'is-active' : ''}
                >
                    Bullet list
                </button> */}

                <div className="relative group inline-block">
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().toggleBulletList().run()}
                        disabled={!editor.can().chain().focus().toggleBulletList().run()}
                        className={`p-2 rounded border ${editor.isActive('bulletList') ? 'bg-gray-200 text-black' : 'text-gray-700'
                            }`}
                    >
                        <FontAwesomeIcon icon={faListUl} />
                    </button>

                    {/* Tooltip */}
                    <div className="absolute left-1/2 -translate-x-1/2 w-max px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        Bullet List
                    </div>
                </div>

                <div className="relative group inline-block">
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().toggleOrderedList().run()}
                        disabled={!editor.can().chain().focus().toggleOrderedList().run()}
                        className={`p-2 rounded border ${editor.isActive('orderedList') ? 'bg-gray-200 text-black' : 'text-gray-700'
                            }`}
                    >
                        <FontAwesomeIcon icon={faListOl} />
                    </button>
                    <div className="absolute left-1/2 -translate-x-1/2 w-max px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        Ordered List
                    </div>
                </div>

                <div className="relative group inline-block">
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                        disabled={!editor.can().chain().focus().toggleCodeBlock().run()}
                        className={`p-2 rounded border ${editor.isActive('codeBlock') ? 'bg-gray-200 text-black' : 'text-gray-700'
                            }`}
                    >
                        <FontAwesomeIcon icon={faCode} />
                    </button>
                    <div className="absolute left-1/2 -translate-x-1/2 w-max px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        Code Block
                    </div>
                </div>

                <div className="relative group inline-block">
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().setHorizontalRule().run()}
                        className="p-2 rounded border text-gray-700 bg-gray-200 hover:bg-gray-300"
                    >
                        <FontAwesomeIcon icon={faMinus} />
                    </button>
                    <div className="absolute left-1/2 -translate-x-1/2 w-max px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        Horizontal Rule
                    </div>
                </div>

                <div className="relative group inline-block">
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().setHardBreak().run()}
                        className="p-2 rounded border text-gray-700 bg-gray-200 hover:bg-gray-300"
                    >
                        <FontAwesomeIcon icon={faLevelDownAlt} />
                    </button>
                    <div className="absolute left-1/2 -translate-x-1/2 w-max px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        Hard Break
                    </div>
                </div>

  <div className="relative group inline-block">
    <button
      type="button"
      onClick={() => editor.chain().focus().undo().run()}
      disabled={!editor.can().undo()}
      className={`p-2 rounded border ${
        editor.can().undo() ? 'text-gray-700 bg-gray-200 hover:bg-gray-300' : 'text-gray-400 cursor-not-allowed bg-gray-100'
      }`}
    >
      <FontAwesomeIcon icon={faUndo} />
    </button>
    <div className="absolute left-1/2 -translate-x-1/2 w-max px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
      Undo
    </div>
  </div>     

  <div className="relative group inline-block">
    <button
      type="button"
      onClick={() => editor.chain().focus().redo().run()}
      disabled={!editor.can().redo()}
      className={`p-2 rounded border ${
        editor.can().redo() ? 'text-gray-700 bg-gray-200 hover:bg-gray-300' : 'text-gray-400 cursor-not-allowed bg-gray-100'
      }`}
    >
      <FontAwesomeIcon icon={faRedo} />
    </button>
    <div className="absolute left-1/2 -translate-x-1/2 w-max px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
      Redo
    </div>
  </div>             

                {/* <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={editor.isActive('orderedList') ? 'is-active' : ''}
                >
                    Ordered list
                </button> */}
                {/* <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                    className={editor.isActive('codeBlock') ? 'is-active' : ''}
                >
                    Code block
                </button> */}
                {/* <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    className={editor.isActive('blockquote') ? 'is-active' : ''}
                >
                    Blockquote
                </button> */}
                {/* <button type="button" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
                    Horizontal rule
                </button> */}
                {/* <button type="button" onClick={() => editor.chain().focus().setHardBreak().run()}>
                    Hard break
                </button> */}
                {/* <button
                    type="button"
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={
                        !editor.can()
                            .chain()
                            .focus()
                            .undo()
                            .run()
                    }
                >
                    Undo
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={
                        !editor.can()
                            .chain()
                            .focus()
                            .redo()
                            .run()
                    }
                >
                    Redo
                </button> */}
                {/* <button
                    type="button"
                    onClick={() => editor.chain().focus().setColor('#FF0000').run()}
                    className={editor.isActive('textStyle', { color: '#FF0000' }) ? 'is-active' : ''}
                >
                    Red
                </button> */}

                <button
                    type="button"
                    onClick={() => {
                        const isRed = editor.isActive('textStyle', { color: '#FF0000' });
                        editor.chain().focus()[isRed ? 'unsetColor' : 'setColor']('#FF0000').run();
                    }}
                    className={editor.isActive('textStyle', { color: '#FF0000' }) ? 'is-active' : ''}
                >
                    Red
                </button>


                {/* <button
                    type="button"
                    onClick={() => document.getElementById('image-upload-input').click()}
                    className="px-2 py-1 border rounded bg-gray-200 hover:bg-gray-300 text-sm"
                >
                    Insert Image
                </button> */}

                <div className="relative group inline-block">
                    <button
                        type="button"
                        onClick={() => document.getElementById('image-upload-input')?.click()}
                        className="p-2 rounded border bg-gray-200 hover:bg-gray-300 text-gray-700"
                    >
                        <FontAwesomeIcon icon={faImage} />
                    </button>
                    <div className="absolute left-1/2 -translate-x-1/2 w-max px-2 py-1 text-sm text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        Insert Image
                    </div>
                </div>

                <input
                    id="image-upload-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                        const file = e.target.files[0]
                        if (file && editor) {
                            insertImage(file, editor)
                        }
                    }}
                    style={{ display: 'none' }}
                />

            </div>
        </div>
    )
}

const extensions = [
    Color.configure({ types: [TextStyle.name, ListItem.name] }),
    TextStyle.configure({ types: [ListItem.name] }),
    StarterKit.configure({
        bulletList: {
            keepMarks: true,
            keepAttributes: false,
        },
        orderedList: {
            keepMarks: true,
            keepAttributes: false,
        },
    }),
    Image.configure({
        inline: false,
        allowBase64: true,
    }),
]

const RichTextEditorTipTap = ({ value, onChange }) => {
    const editor = useEditor({
        extensions,
        content: value,
        autofocus: true,
        editorProps: {
            handleDrop: function (view, event, slice, moved) {
                event.preventDefault(); // Good practice to prevent default browser drop behavior
                // event.dataTransfer.files[0] - handles dropping several files
                if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) { // if dropping external files
                    let file = event.dataTransfer.files[0]; // the dropped file
                    let filesize = ((file.size / 1024) / 1024).toFixed(4); // get the filesize in MB

                    if ((file.type === "image/jpeg" || file.type === "image/png") && filesize < 10) { // check valid image type under 10MB
                        let _URL = window.URL || window.webkitURL;
                        let img = new window.Image(); // <--- THE FIX IS HERE
                        img.src = _URL.createObjectURL(file);

                        img.onload = function () {
                            _URL.revokeObjectURL(img.src); // Clean up the object URL
                            if (this.width > 5000 || this.height > 5000) {
                                window.alert("Your images need to be less than 5000 pixels in height and width.");
                            } else {
                                // Placeholder for your actual image upload and insertion logic
                                console.log("Image is valid, proceeding to upload:", file.name);

                                // Example: If using Base64 and you have allowBase64: true in Image extension
                                const reader = new FileReader();
                                reader.onload = (e) => {
                                    const src = e.target.result;
                                    // Insert image into Tiptap editor
                                    view.dispatch(
                                        view.state.tr.replaceSelectionWith(
                                            view.state.schema.nodes.image.create({ src })
                                        ).scrollIntoView()
                                    );
                                };
                                reader.readAsDataURL(file);

                                /*
                                // OR: If uploading to a server:
                                // uploadImage will be your function to upload the image
                                uploadImage(file).then(function (imageUrl) { // response is the image url
                                    // Insert image into Tiptap editor
                                    if (imageUrl) {
                                        view.dispatch(
                                            view.state.tr.replaceSelectionWith(
                                                view.state.schema.nodes.image.create({ src: imageUrl })
                                            ).scrollIntoView()
                                        );
                                    }
                                }).catch(function (error) {
                                    console.error("Upload error:", error);
                                    window.alert("There was a problem uploading your image, please try again.");
                                });
                                */
                            }
                        };
                        img.onerror = function () {
                            _URL.revokeObjectURL(img.src); // Clean up
                            window.alert("There was a problem loading the image.");
                        };
                    } else {
                        window.alert("Images need to be in JPG or PNG format and less than 10MB in size.");
                    }
                    return true; // Indicate that we've handled the drop event
                }
                return false; // Let ProseMirror handle it otherwise
            }
        },
        onUpdate({ editor }) {
            const html = editor.getHTML()
            onChange(html)
        },
    })

    if (!editor) return null

    return (
        <div className="rich-text-content">
            <MenuBar editor={editor} />
            <EditorContent editor={editor} />
        </div>
    )
}

export default RichTextEditorTipTap