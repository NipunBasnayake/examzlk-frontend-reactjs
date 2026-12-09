import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuestionBankPage } from './QuestionBankPage';
import { TopicManagementPage } from './TopicManagementPage';
import { QuestionReviewPage } from './QuestionReviewPage';

const authState = vi.hoisted(() => ({ permissions: ['question.read','question.create','question.update','question.archive','question.answer.read','question.review','topic.manage'] }));
vi.mock('../app/auth', () => ({ useAuth: () => ({ workspaceContext: { permissions: authState.permissions } }) }));
vi.mock('../services/api/academic', () => ({ listSubjects: vi.fn().mockResolvedValue([]) }));
vi.mock('../services/api/questionBank', () => ({
  listQuestions: vi.fn().mockResolvedValue({items:[],page:1,limit:20,total:0,totalPages:0}),
  listTopics: vi.fn().mockResolvedValue([]),
  listReviewQueue: vi.fn().mockResolvedValue({items:[],page:1,limit:100,total:0,totalPages:0}),
  createQuestion: vi.fn(), updateQuestion: vi.fn(), getQuestionAnswer: vi.fn(),
  archiveQuestion: vi.fn(), duplicateQuestion: vi.fn(), submitQuestionForReview: vi.fn(),
  createTopic: vi.fn(), archiveTopic: vi.fn(), reviewQuestion: vi.fn(),
}));

describe('Question bank pages', () => {
  it('shows the empty question bank and opens the editor', async () => {
    const user = userEvent.setup();
    render(<QuestionBankPage />);
    expect(await screen.findByText('No questions found')).toBeTruthy();
    await user.click(screen.getAllByRole('button', {name:/new question/i})[0]);
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByRole('heading', {name:'Create question'})).toBeTruthy();
  });

  it('shows the empty topic state', async () => {
    render(<TopicManagementPage />);
    expect(await screen.findByText('No topics yet')).toBeTruthy();
  });

  it('shows a clear empty state for authorized reviewers', async () => {
    render(<QuestionReviewPage />);
    expect(await screen.findByText('Review queue is clear')).toBeTruthy();
  });
});
