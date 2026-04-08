import React, { useState, useRef } from "react";
import './TinyMCEEditor.css';

const TinyMCEEditor = ({ value = "", onChange, placeholder = "Descripcion del producto..." }) => {
  const [content, setContent] = useState(value);
  const [showImageUrlInput, setShowImageUrlInput] = useState(false);
  const [tempImageUrl, setTempImageUrl] = useState("");
  const textareaRef = useRef(null);

  const handleChange = (e) => {
    const newContent = e.target.value;
    setContent(newContent);
    if (onChange) {
      onChange(newContent);
    }
  };

  const insertImage = () => {
    if (!tempImageUrl.trim()) {
      alert("Ingrese una URL de imagen valida");
      return;
    }
    
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    
    const imgHtml = `<img src="${tempImageUrl}" alt="Imagen" style="max-width: 100%; border-radius: 8px; margin: 10px 0;" />`;
    const newContent = content.substring(0, start) + imgHtml + content.substring(start);

    setContent(newContent);
    if (onChange) onChange(newContent);
    setTempImageUrl("");
    setShowImageUrlInput(false);
    setTimeout(() => textarea.focus(), 10);
  };

  const insertLink = () => {
    const url = prompt("Ingrese la URL del enlace:");
    if (!url) return;
    const text = prompt("Ingrese el texto del enlace:", "Ver mas");
    if (!text) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const linkHtml = `<a href="${url}" target="_blank" rel="noopener noreferrer" style="color: #4B5320;">${text}</a>`;
    const newContent = content.substring(0, start) + linkHtml + content.substring(start);

    setContent(newContent);
    if (onChange) onChange(newContent);
    setTimeout(() => textarea.focus(), 10);
  };

  return (
    <div className="tinymce-container">
      {showImageUrlInput && (
        <div className="tinymce-image-input">
          <input
            type="text"
            placeholder="https://ejemplo.com/imagen.jpg"
            value={tempImageUrl}
            onChange={(e) => setTempImageUrl(e.target.value)}
          />
          <button onClick={insertImage}>Insertar</button>
          <button onClick={() => setShowImageUrlInput(false)}>Cancelar</button>
        </div>
      )}
      
    
      
      <textarea
        ref={textareaRef}
        className="tinymce-textarea"
        rows="8"
        value={content}
        onChange={handleChange}
        placeholder={placeholder}
      />
      
      <div className="tinymce-preview">
        <small className="preview-label">Vista previa:</small>
        <div className="preview-content" dangerouslySetInnerHTML={{ __html: content || "Vista previa..." }} />
      </div>
    </div>
  );
};

export default TinyMCEEditor;