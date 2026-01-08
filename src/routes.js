import React from 'react'
import ProtectedRoute from './Routes/ProtectedRoute'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Profile = React.lazy(() => import('./MyPages/Profile/ProfilePage'))
const AdminInvitationsTable = React.lazy(() => import('./MyPages/InvitationsForAdmin/AdminInvitationsTable'))
const ClientPage = React.lazy(() => import('./MyPages/Clients/ClientPage'))
const ClientDetailsPage = React.lazy(() => import('./MyPages/Clients/ClientDetailsPage'))
const PoliciesPage = React.lazy(() => import('./MyPages/Policies/PoliciesPage'))
const CarrierPage =  React.lazy(() => import('./MyPages/CarrierCertification/CarrierPage'))
const Appointment = React.lazy(() => import('./MyPages/Appointments/AppointmentPage'))
const AppointmentCalender = React.lazy(() => import('./MyPages/Appointments/AppointmentCalendar'))
const ApprovedPage = React.lazy(() => import('./MyPages/AdminApproved/ApprovedPage'))
const DeniedPage = React.lazy(() => import('./MyPages/AdminDenied/DeniedPage'))
const SuspendedPage = React.lazy(() => import('./MyPages/AdminSuspendid/SuspendedPage'))
const StripePage =   React.lazy(() => import('./MyPages/AgentStripePlans/StripePage'))
const StripeSuccessPage =   React.lazy(() => import('./MyPages/AgentStripePlans/StripeSuccessPage'))
const StripeCancelPage =   React.lazy(() => import('./MyPages/AgentStripePlans/StripeCancelPage'))
const AdminPlans =   React.lazy(() => import('./MyPages/AdminStripePlans/AdminPlans'))
const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },
  { path: '/profile', name: 'Profile', element: Profile },
  { path: '/invitations', name: 'Admin Invitations', element: AdminInvitationsTable },
  { path: '/clients', name: 'Clients', element: ClientPage },
 { path: '/clients/details', name: 'Client Details', element: ClientDetailsPage },
  // { path: '/policies', name: 'Policies', element: PoliciesPage },
 
{ 
    path: '/policies', 
    name: 'Policies', 
    element: () => (
        <ProtectedRoute>
          <PoliciesPage />
        </ProtectedRoute>
    )
  },
 
 { path: '/appointments', name: 'Add Appointments', element: Appointment },
 { path: '/calendar', name: 'Appointments', element: AppointmentCalender },
 { path: '/carrier', name: 'Carrier', element: CarrierPage },
 { path: '/approved', name: 'Approved', element: ApprovedPage },
 { path: '/denied', name: 'Denied', element: DeniedPage },
 { path: '/suspended', name: 'Suspended', element: SuspendedPage },


  { path: '/plans', name: 'Payment', element: StripePage },
  { path: '/success', name: 'Payment', element: StripeSuccessPage },
  { path: '/cancel', name: 'Payment', element: StripeCancelPage },
  { path: '/admin-plans', name: 'Plans', element: AdminPlans },
]

export default routes
