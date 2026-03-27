import { prisma } from '@/lib/db/prisma';

export default async function QuizPage({ params }: { params: Promise<{ sectionId: string }> }) {
  const { sectionId } = await params;
  const questions = await prisma.quizQuestion.findMany({
    where: { sectionId, active: true },
    include: { answerOptions: { orderBy: { sortOrder: 'asc' } } },
    take: 5,
  });

  return (
    <form className="card grid" method="post" action="/api/user/training/quiz">
      <h1>Quiz</h1>
      {questions.map((q) => (
        <fieldset key={q.id}>
          <legend>{q.prompt}</legend>
          {q.answerOptions.map((option) => (
            <label key={option.id}>
              <input type={q.multiSelect ? 'checkbox' : 'radio'} name={`question_${q.id}`} value={option.id} />
              {option.label}
            </label>
          ))}
        </fieldset>
      ))}
      <button className="button" type="submit">Antworten prüfen</button>
    </form>
  );
}
