import Link from 'next/link';
import { prisma } from '@/lib/db/prisma';

export default async function UserDashboardPage() {
  const assignments = await prisma.trainingAssignment.findMany({
    include: { training: true },
    take: 20,
  });

  return (
    <section className="grid">
      <h1>User Dashboard</h1>
      {assignments.map((assignment) => (
        <article key={assignment.id} className="card">
          <h3>{assignment.training.title}</h3>
          <p className="muted">Status: {assignment.status}</p>
          <Link className="button" href={`/user/training/${assignment.id}/language`}>
            Schulung starten
          </Link>
        </article>
      ))}
    </section>
  );
}
