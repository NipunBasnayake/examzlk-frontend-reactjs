import { createBrowserRouter } from 'react-router-dom';
import { App, Dashboard, Placeholder, WorkspaceLayout } from './App';
import { ThemeProvider } from './theme';
import { RequireAuth, RequireWorkspace } from './auth';
import { DesignSystemLab } from '../pages/DesignSystemLab';
import { ClassesPage, SubjectsPage } from '../pages/AcademicPages';
import { ExaminationsPage } from '../pages/ExaminationsPage';
import { QuestionBankPage } from '../pages/QuestionBankPage';
import { TopicManagementPage } from '../pages/TopicManagementPage';
import { QuestionReviewPage } from '../pages/QuestionReviewPage';
import { PapersPage } from '../pages/PapersPage';
import { StudentsPage } from '../pages/StudentsPage';
import { StudentExamsPage } from '../pages/StudentExamsPage';
import { MarkingPage } from '../pages/MarkingPage';
import { ResultsPage } from '../pages/ResultsPage';
import { ForgotPasswordPage, InvitationAcceptPage, InvitationManagementPage, LoginPage, RegisterPage, ResetPasswordPage, VerifyAccountPage, WorkspaceSelectPage } from '../pages/AuthPages';
const page=(title:string,purpose:string,phase:string)=><Placeholder title={title} purpose={purpose} phase={phase}/>;
const developmentRoutes=import.meta.env.DEV?[{path:'/dev/design-system',element:<DesignSystemLab/>}]:[];
export const router=createBrowserRouter([
  {path:'/',element:<App/>},
  {path:'/login',element:<LoginPage/>},{path:'/register',element:<RegisterPage/>},{path:'/forgot-password',element:<ForgotPasswordPage/>},{path:'/reset-password',element:<ResetPasswordPage/>},{path:'/verify-account',element:<VerifyAccountPage/>},{path:'/invitations/accept',element:<InvitationAcceptPage/>},{path:'/select-workspace',element:<RequireAuth><WorkspaceSelectPage/></RequireAuth>},
  {element:<RequireAuth><RequireWorkspace><ThemeProvider><WorkspaceLayout/></ThemeProvider></RequireWorkspace></RequireAuth>,children:[
    {path:'/dashboard',element:<Dashboard/>},{path:'/students',element:<StudentsPage/>},{path:'/student-exams',element:<StudentExamsPage/>},{path:'/student-exams/:attemptId',element:<StudentExamsPage/>},{path:'/classes',element:<ClassesPage/>},{path:'/subjects',element:<SubjectsPage/>},{path:'/branches',element:page('Branches','Coordinate institute locations.','Phase 02')},{path:'/question-bank',element:<QuestionBankPage/>},{path:'/question-topics',element:<TopicManagementPage/>},{path:'/question-review',element:<QuestionReviewPage/>},{path:'/papers',element:<PapersPage/>},{path:'/examinations',element:<ExaminationsPage/>},{path:'/marking',element:<MarkingPage/>},{path:'/results',element:<ResultsPage/>},{path:'/my-results',element:<ResultsPage mine/>},{path:'/analytics',element:page('Analytics','Explore operations.','Phase 09')},{path:'/staff',element:page('Staff','Coordinate workspace responsibilities.','Phase 02')},{path:'/invitations',element:<InvitationManagementPage/>},{path:'/settings',element:page('Settings','Configure workspace preferences.','Phase 02')},...developmentRoutes,{path:'*',element:page('Page not found','The requested workspace route does not exist.','the next navigation review')}]}]);
