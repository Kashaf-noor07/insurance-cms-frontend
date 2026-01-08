import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilNotes,
  cilSpeedometer,
  cilUser,cilPeople,cilBalanceScale ,cilCalendar,
  cilAddressBook,
  cilMoodGood,
  cilMedicalCross,
  cilWarning,
  cilBan,
  cilCheck,
  cilKeyboard,
  cilCreditCard
} from '@coreui/icons'
import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'
const getNav = () => {
  const role = localStorage.getItem("role");

 return [

  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
   
  },
 

  {
    component: CNavTitle,
    name: 'Components',
  },
 
   ...(role === "admin"
      ? [

           {
      component: CNavItem,
      name: 'Invitations',
      to: '/invitations',
      icon: <CIcon icon={cilNotes} customClassName="nav-icon" />,
    },
     {
      component: CNavItem,
      name: 'Denied',
      to: '/denied',
      icon: <CIcon icon={cilWarning} customClassName="nav-icon" />,
    },
           {
      component: CNavItem,
      name: 'Approved',
      to: '/approved',
      icon: <CIcon icon={cilCheck} customClassName="nav-icon" />,
    },
          
           {
      component: CNavItem,
      name: 'Suspended',
      to: '/suspended',
      icon: <CIcon icon={cilBan} customClassName="nav-icon" />,
    },
           {
      component: CNavItem,
      name: 'Plans',
      to: '/admin-plans',
      icon: <CIcon icon={cilCreditCard} customClassName="nav-icon" />,
    },
       
 ] : []),

  ...(role === "agent"
      ? [
           {
      component: CNavItem,
      name: 'Clients',
      to: '/clients',
      icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
    },
     {
      component: CNavItem,
      name: 'Policies',
      to: '/policies',
      icon: <CIcon icon={cilBalanceScale} customClassName="nav-icon" />,
    },
   
       {
      component: CNavItem,
      name: 'Appointments',
      to: '/appointments',
      icon: <CIcon icon={cilCalendar} customClassName="nav-icon" />,
    },
       {
      component: CNavItem,
      name: 'Carrier & Certification',
      to: '/carrier',
      icon: <CIcon icon={cilAddressBook} customClassName="nav-icon" />,
    },
       {
      component: CNavItem,
      name: 'Subscription Plans',
      to: '/plans',
      icon: <CIcon icon={cilKeyboard} customClassName="nav-icon" />,
    },
        ]
      : []),

      
   
]
}

export default getNav
