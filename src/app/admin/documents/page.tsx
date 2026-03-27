import { prisma } from '@/lib/db/prisma';
import { DocumentUploadForm } from '@/components/admin/document-upload-form';

export default async function AdminDocumentsPage() {
  const documents = await prisma.document.findMany({
    include: { currentVersion: true, originalLanguage: true },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  return (
    <div className="grid">
      <h1>Admin · Dokumente</h1>
      <DocumentUploadForm />
      <section className="card">
        <h2>Dokumentenliste</h2>
        <table>
          <thead>
            <tr><th>Titel</th><th>Kategorie</th><th>Sprache</th><th>Version</th><th>Status</th></tr>
          </thead>
          <tbody>
            {documents.map((doc) => (
              <tr key={doc.id}>
                <td>{doc.title}</td>
                <td>{doc.category}</td>
                <td>{doc.originalLanguage.label}</td>
                <td>{doc.currentVersion?.versionLabel ?? '-'}</td>
                <td>{doc.isActive ? 'Aktiv' : 'Inaktiv'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
