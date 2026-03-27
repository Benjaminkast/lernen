'use client';

import { useState } from 'react';

export function DocumentUploadForm() {
  const [status, setStatus] = useState<string>('');

  async function onSubmit(formData: FormData) {
    setStatus('Upload läuft...');
    const response = await fetch('/api/admin/documents', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      setStatus('Upload fehlgeschlagen');
      return;
    }

    setStatus('Upload erfolgreich');
  }

  return (
    <form action={onSubmit} className="card grid">
      <h2>Dokument hochladen</h2>
      <input className="input" name="title" placeholder="Titel" required />
      <textarea className="input" name="description" placeholder="Beschreibung" required />
      <input className="input" name="category" placeholder="Kategorie" required />
      <input className="input" name="versionLabel" placeholder="Version z.B. v1.0" defaultValue="v1.0" required />
      <select name="originalLanguageCode" defaultValue="de">
        <option value="de">Deutsch</option>
        <option value="en">English</option>
      </select>
      <label><input type="checkbox" name="isMandatory" /> Pflichtdokument</label>
      <input name="file" type="file" accept=".pdf,.docx,.txt" required />
      <button className="button" type="submit">Hochladen</button>
      <p className="muted">{status}</p>
    </form>
  );
}
