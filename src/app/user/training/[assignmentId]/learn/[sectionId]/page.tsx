import Link from 'next/link';
import { prisma } from '@/lib/db/prisma';

export default async function LearningSectionPage({
  params,
}: {
  params: Promise<{ assignmentId: string; sectionId: string }>;
}) {
  const { assignmentId, sectionId } = await params;
  const section = await prisma.learningSection.findUniqueOrThrow({ where: { id: sectionId } });

  return (
    <article className="card">
      <h1>{section.title}</h1>
      <p>{section.body}</p>
      <div className="progress"><span style={{ width: '65%' }} /></div>
      <p className="muted">Nächster Schritt: Quiz bestehen.</p>
      <Link className="button" href={`/user/training/${assignmentId}/quiz/${sectionId}`}>
        Zum Quiz
      </Link>
    </article>
  );
}
