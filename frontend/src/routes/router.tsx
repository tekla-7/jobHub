import {createBrowserRouter} from "react-router-dom";
import RootRedirect from "./RootRedirect";
import React from "react";
import ErrorPage from "../shared/components/Error";
import PublicRoute from "./PublicRoute";
import NotFoundPage from "../shared/components/NotFound";
import AuthLayout from "../features/auth/layout/AuthLayout";
import LoginPage from "../features/auth/LoginPage";
import RegisterPage from "../features/auth/RegisterPage";
import {QueryCache, QueryClient} from "@tanstack/react-query";
import {ProtectedRoute} from "./ProtectedRoutes";
import {Placeholder} from "../shared/components/Placeholders";
import PublicLayout from "../shared/layouts/PublicLayout";
import DashboardLayout from "../shared/layouts/DashboardLayout";
import LandingPage from "../features/landing/LandingPage";
import JobsPage from "../features/jobs/JobsPage";
import JobDetailsPage from "../features/jobs/JobDetailsPage";
import ForEmployersPage from "../features/forEmployers/ForEmployersPage";
import CompaniesPage from "../features/companies/CompaniesPage";
import CompanyPage from "../features/companies/CompantPage";
import CreateCompanyPage from "../features/companies/CreateCompanyPage";
import DashboardPage from "../features/dashboard/DashboardPage";
import ProfilePage from "../features/Profile/ProfilePage";
import EditProfilePage from "../features/Profile/EditProfilePage";
import ApplicationsPage from "../features/applications/ApplicarionsPage";
import SavedJobsPage from "../features/Saved/SavedJobsPage";
import SettingsPage from "../features/Settings/SettingsPage";
import OverviewPage from "../features/employer/OverviewPage";
const P = (title: string) => <Placeholder title={title} />;

// const router = createBrowserRouter([
//     {
//         path: '/',
//         element: <RootRedirect/>
//     },
//     {
//         path: '/',
//         // element: <RootRedirect to='/' />
//         children:[
//
//         ]
//     },
//     {
//         path: '/',
//         errorElement: <ErrorPage />,
//         children: [
//             { path: 'jobs', element: P('Jobs') },
//             { path: 'jobs/:id', element: P('Job details') },
//             { path: 'companies', element: P('Companies') },
//             { path: 'companies/:id', element: P('Company page') },
//             { path: 'for-employers', element: P('For employers') },
//         ],
//     },
//     {
//         path: '/authentication',
//         element: <PublicRoute><AuthLayout/></PublicRoute>,
//         errorElement: <ErrorPage/>,
//         children: [
//             {
//                 path: 'login',
//                 element: <LoginPage/>,
//                 // action: loginAction
//             },
//             {
//                 path: 'register',
//                 element: <RegisterPage/>,
//                 // action: signUpAction
//             }
//         //     {
//         //         path: 'reset-password',
//         //         element: <ResetPassword/>,
//         //         action: resetPasswordAction
//         //     },
//          ]
//     },
//     {
//         path: '/dashboard',
//         element: <ProtectedRoute context="personal"><DashboardShell /></ProtectedRoute>,
//         errorElement: <ErrorPage />,
//         children: [
//
//             { index: true, element: P('My overview') },
//             { path: 'profile', element: P('My profile') },
//             { path: 'profile/edit', element: P('Edit profile') },
//             { path: 'saved', element: P('Saved jobs') },
//             { path: 'applications', element: P('Applications') },
//             { path: 'settings', element: P('Settings') },
//         ],
//     },
//     {
//         path: '*',
//         element: <NotFoundPage/>
//     },
// ])
const router = createBrowserRouter([
    {
        path: '/',
        element: <PublicLayout />,
        errorElement: <ErrorPage />,
        children: [
            { index: true, element:<LandingPage/>},
            { path: 'jobs', element:<JobsPage/>},
            { path: 'jobs/:id', element: <JobDetailsPage/> },
            { path: 'companies', element: <CompaniesPage/> },
            { path: 'companies/:id', element: <CompanyPage/> },
            { path: 'for-employers', element: <ForEmployersPage/> },
        ],
    },
    {
        path: '/create-company',
        element: <ProtectedRoute><AuthLayout /></ProtectedRoute>,
        errorElement: <ErrorPage />,
        children: [{ index: true, element: <CreateCompanyPage /> }],
    },
    //  only allow not login
    {
        path: '/authentication',
        element: <PublicRoute><AuthLayout /></PublicRoute>,
        errorElement: <ErrorPage />,
        children: [
            { path: 'login', element: <LoginPage /> },
            { path: 'register', element: <RegisterPage /> },
            // { path: 'reset-password', element: <ResetPassword /> },
        ],
    },

    // login user
    {
        path: '/dashboard',
        element: <ProtectedRoute context="personal"><DashboardLayout variant="personal" /></ProtectedRoute>,
        errorElement: <ErrorPage />,
        children: [
            { index: true, element:<DashboardPage /> },
            { path: 'profile', element: <ProfilePage/> },
            { path: 'profile/edit', element: <EditProfilePage /> },
            { path: 'saved', element: <SavedJobsPage/> },
            { path: 'applications', element: <ApplicationsPage/> },
            { path: 'settings', element:<SettingsPage/> },
        ],
    },

    //  company
    {
        path: '/employer',
        element: <ProtectedRoute context="company"><DashboardLayout variant="company" /></ProtectedRoute>,
        errorElement: <ErrorPage />,
        children: [
            // owner / admin / recruiter
            { index: true, element:<OverviewPage /> },
            { path: 'jobs', element: P('My jobs') },
            { path: 'jobs/new', element: P('Create job') },
            { path: 'jobs/:id/applicants', element: P('Applicants') },
            { path: 'company', element: P('Company page') },
            // owner + admin
            { path: 'team', element: <ProtectedRoute context="company" companyRoles={['owner', 'admin']}>{P('Team')}</ProtectedRoute> },
            // owner only
            { path: 'company/edit', element: <ProtectedRoute context="company" companyRoles={['owner']}>{P('Edit company')}</ProtectedRoute> },
        ],
    },

    { path: '*', element: <NotFoundPage /> },
]);
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: false,
            refetchOnWindowFocus: false,
        },
    },
    // queryCache: new QueryCache({
    //     onError: (error) => {
    //         if (error instanceof ApiError && error.code === 401 && isAuthenticated()) {
    //             // signOut();
    //         }            }
    //
    // }),
})
export default router;