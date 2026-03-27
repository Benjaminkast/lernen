import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ assignmentId: string }> },
) {
  const { assignmentId } = await context.params;
  const lang = request.nextUrl.searchParams.get('lang') ?? 'de';

  const assignment = await prisma.trainingAssignment.update({
    where: { id: assignmentId },
    data: {
      selectedLanguage: lang,
      status: 'IN_PROGRESS',
      startedAt: new Date(),
    },
    include: {
      training: {
        include: {
          documents: {
            include: { document: { include: { currentVersion: { include: { sections: true } } } } },
            orderBy: { sortOrder: 'asc' },
          },
        },
      },
    },
  });

  const firstSection = assignment.training.documents[0]?.document.currentVersion?.sections[0];
  if (!firstSection) {
    return NextResponse.redirect(new URL('/user/dashboard', request.url));
  }

  return NextResponse.redirect(new URL(`/user/training/${assignmentId}/learn/${firstSection.id}`, request.url));
}
