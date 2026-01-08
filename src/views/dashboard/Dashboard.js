import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'
import CIcon from '@coreui/icons-react'
import { cilOptions, cilChartPie, cilBalanceScale, cilCalendar, cilPeople } from '@coreui/icons'
import { CChartLine } from '@coreui/react-chartjs'
import { FaEdit, FaPlus, FaEye } from 'react-icons/fa'
import PolarChartDasboard from './PolarChartDasboard'

import {
  CCol,
  CDropdown,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CRow,
  CCard,
  CWidgetStatsA,
  CWidgetStatsF,
  CWidgetStatsE,
} from '@coreui/react'
import AppointmentCalendar from '../../MyPages/Appointments/AppointmentCalendar'
import { CChartBar } from '@coreui/react-chartjs'
import { cilPlus } from '@coreui/icons'
const Dashboard = () => {
  const API_URL = import.meta.env.VITE_API_URL
  const navigate = useNavigate()

  // Get role from localStorage - either from userInfo or separate role key
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
  const role = userInfo.role || localStorage.getItem('role') || ''

  const authHeader = {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  }

  const [totalClients, setTotalClients] = useState(0)
  const [monthlyClients, setMonthlyClients] = useState(Array(12).fill(0))

  const [upcomingCount, setUpcomingCount] = useState(0)
  const [monthlyAppointments, setMonthlyAppointments] = useState(Array(12).fill(0))

  const [todayAppointments, setTodayAppointments] = useState(0)
  const [todayPolicies, setTodayPolicies] = useState(0)
  const [clientPolicy, setClientPolicy] = useState(0)

  const [upcomingPolicies, setUpcomingPolicies] = useState(0)
  const [monthlyPolicies, setMonthlyPolicies] = useState(Array(12).fill(0))

  const [totalInvites, setTotalInvites] = useState(0)
  const [monthlyInvites, setMonthlyInvites] = useState(Array(12).fill(0))

  const [totalDeniedAgents, setTotalDeniedAgents] = useState(0)
  const [monthlyDeniedAgents, setMonthlyDeniedAgents] = useState(Array(12).fill(0))

  const [totalApprovedAgents, setTotalApprovedAgents] = useState(0)
  const [monthlApprovedAgents, setMonthlyApprovedAgents] = useState(Array(12).fill(0))

  const [totalSuspendedAgents, setTotalSuspendedAgents] = useState(0)
  const [monthlSuspendedAgents, setMonthlySuspendedAgents] = useState(Array(12).fill(0))

  // State for Add Client modal
  const [showAddClientModal, setShowAddClientModal] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login')
      return
    }

    if (role === 'agent') {
      const fetchTodaysData = async () => {
        try {
          const [clientRes, appointmentRes, policyRes] = await Promise.all([
            axios.get(`${API_URL}/client/client-with-policy`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
            axios.get(`${API_URL}/appointment/today-appointments`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
            axios.get(`${API_URL}/policy/today-policies-renewal`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
          ])

          setClientPolicy(clientRes.data.clientsWithPolicyCount)
          setTodayAppointments(appointmentRes.data.totalTodayAppointments)
          setTodayPolicies(policyRes.data.totalTodayPolicyRenewals)
        } catch (error) {
          console.error('Error fetching dashboard totals:', error)
        }
      }

      fetchTodaysData()
    }
  }, [navigate, role])

  useEffect(() => {
    if (role === 'admin') {
      const fetchDashboardAdminData = async () => {
        try {
          const [invitesRes, deniedAgentsRes, approvedAgentRes, suspendedAgentRes] =
            await Promise.all([
              axios.get(`${API_URL}/auth/total-invite-agents`, authHeader),
              axios.get(`${API_URL}/auth/monthly-denied-agents`, authHeader),
              axios.get(`${API_URL}/auth/monthly-approved-agents`, authHeader),
              axios.get(`${API_URL}/auth/monthly-suspended-agents`, authHeader),
            ])

          setTotalInvites(invitesRes.data.totalInvites)
          setMonthlyInvites(invitesRes.data.monthlyInvites)

          setTotalDeniedAgents(deniedAgentsRes.data.data?.totalDenied)
          setMonthlyDeniedAgents(deniedAgentsRes.data.data?.monthlyDataDenied)

          setTotalApprovedAgents(approvedAgentRes.data.data?.total || 0)
          setMonthlyApprovedAgents(approvedAgentRes.data.data?.monthlyData || Array(12).fill(0))

          setTotalSuspendedAgents(suspendedAgentRes.data.data?.totalSuspended || 0)
          setMonthlySuspendedAgents(suspendedAgentRes.data.data.monthlyDataSuspended)
        } catch (err) {
          console.error('Admin Dashboard fetch error', err)
        }
      }

      fetchDashboardAdminData()
    }
  }, [role])

  useEffect(() => {
    if (role === 'agent') {
      const fetchDashboardData = async () => {
        try {
          const [clientsRes, weekAppointmentsRes, monthlyPoliciesRes] = await Promise.all([
            axios.get(`${API_URL}/client/total-client`, authHeader),
            axios.get(`${API_URL}/appointment/week-appointments`, authHeader),
            axios.get(`${API_URL}/policy/thirty-days-policies`, authHeader),
          ])

          setTotalClients(clientsRes.data.totalClients)
          setMonthlyClients(clientsRes.data.monthlyClients)

          setUpcomingCount(weekAppointmentsRes.data.totalUpcomingAppointments)
          setMonthlyAppointments(weekAppointmentsRes.data.monthlyAppointments)

          setUpcomingPolicies(monthlyPoliciesRes.data.totalUpcomingPolicies)
          setMonthlyPolicies(monthlyPoliciesRes.data.monthlyPolicies)
        } catch (err) {
          console.error('Dashboard fetch error', err)
        }
      }

      fetchDashboardData()
    }
  }, [role])

  const monthLabels = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ]

  const handleAddClient = () => {
    navigate('/clients', { state: { openAddModal: true } })
  }
  const handleAddAppointment = () => {
    navigate('/appointments', { state: { openAddModal: true } })
  }
  const handleAddPolicy = () => {
    navigate('/policies', { state: { openAddModal: true } })
  }

  // Check if user is authenticated
  if (!role) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <h4>Not Authenticated</h4>
          <p>Please login to access the dashboard</p>
          <Link to="/login" className="btn btn-primary">
            Go to Login
          </Link>
        </div>
      </div>
    )
  }
    const cardStyle = {
  width: "100%",
  height: "640px",
  backgroundColor: "white",
  padding: "20px",
  borderRadius: "10px",
};

  return (
    <>
      {/* clients dashboard */}
      {role === 'agent' && (
        <>
          {/* Dashboard Cards - Responsive Layout */}
          <CRow className="mb-3 mb-md-4">
            {/* Total Clients Card */}
            <CCol xs={12} md={4} className="mb-3 mb-md-0">
              <CWidgetStatsA
                className="h-100"
                color="info"
                title="Total Clients"
                value={totalClients}
                action={
                  <CDropdown alignment="end">
                    <CDropdownToggle color="transparent" caret={false} className="p-0">
                      <CIcon icon={cilOptions} className="text-white" />
                    </CDropdownToggle>
                    <CDropdownMenu>
                      <CDropdownItem onClick={handleAddClient}>
                        <div className="d-flex align-items-center gap-2">
                          <FaPlus className="text-primary" />
                          <span>Add Client</span>
                        </div>
                      </CDropdownItem>
                      <CDropdownItem onClick={() => navigate('/clients')}>
                        <div className="d-flex align-items-center gap-2">
                          <FaEye className="text-success" />
                          <span>View Clients</span>
                        </div>
                      </CDropdownItem>
                    </CDropdownMenu>
                  </CDropdown>
                }
                chart={
                  <CChartLine
                    className="mt-3 mx-3"
                    style={{ height: '60px' }}
                    data={{
                      labels: monthLabels,
                      datasets: [
                        {
                          data: monthlyClients,
                          borderColor: 'rgba(255,255,255,.55)',
                          backgroundColor: 'transparent',
                          tension: 0.4,
                        },
                      ],
                    }}
                    options={{
                      plugins: { legend: { display: false } },
                      maintainAspectRatio: false,
                      scales: {
                        x: {
                          display: false,
                          grid: { display: false },
                        },
                        y: {
                          display: false,
                          grid: { display: false },
                        },
                      },
                    }}
                  />
                }
              />
            </CCol>

            {/* Upcoming Appointments Card */}
            <CCol xs={12} md={4} className="mb-3 mb-md-0">
              <CWidgetStatsA
                className="h-100"
                color="warning"
                title={
                  <span className="d-flex flex-column">
                    <span>Upcoming Appointments</span>
                    <small className="fs-6 fw-normal mt-1"> ( In Next 7 Days )</small>
                  </span>
                }
                value={upcomingCount}
                action={
                  <CDropdown alignment="end">
                    <CDropdownToggle color="transparent" caret={false} className="p-0">
                      <CIcon icon={cilOptions} className="text-white" />
                    </CDropdownToggle>
                    <CDropdownMenu>
                      <CDropdownItem onClick={handleAddAppointment}>
                        <div className="d-flex align-items-center gap-2">
                          <FaPlus className="text-primary" />
                          <span>Add Appointment</span>
                        </div>
                      </CDropdownItem>
                      <CDropdownItem onClick={() => navigate('/appointments')}>
                        <div className="d-flex align-items-center gap-2">
                          <FaEye className="text-success" />
                          <span>View Appointments</span>
                        </div>
                      </CDropdownItem>
                    </CDropdownMenu>
                  </CDropdown>
                }
                chart={
                  <CChartLine
                    className="mt-3"
                    style={{ height: '60px' }}
                    data={{
                      labels: monthLabels,
                      datasets: [
                        {
                          data: monthlyAppointments,
                          backgroundColor: 'rgba(255,255,255,.2)',
                          borderColor: 'rgba(255,255,255,.55)',
                          fill: true,
                          tension: 0.4,
                        },
                      ],
                    }}
                    options={{
                      plugins: { legend: { display: false } },
                      maintainAspectRatio: false,
                      scales: {
                        x: {
                          display: false,
                          grid: { display: false },
                        },
                        y: {
                          display: false,
                          grid: { display: false },
                        },
                      },
                    }}
                  />
                }
              />
            </CCol>

            {/* Upcoming Policies Card */}
            <CCol xs={12} md={4}>
              <CWidgetStatsA
                className="h-100"
                color="danger"
                title={
                  <span className="d-flex flex-column">
                    <span>Renewal due of Policies</span>
                    <small className="fs-6 fw-normal mt-1">( In Next 30 Days )</small>
                  </span>
                }
                value={upcomingPolicies}
                action={
                  <CDropdown alignment="end">
                    <CDropdownToggle color="transparent" caret={false} className="p-0">
                      <CIcon icon={cilOptions} className="text-white" />
                    </CDropdownToggle>
                    <CDropdownMenu>
                      <CDropdownItem onClick={handleAddPolicy}>
                        <div className="d-flex align-items-center gap-2">
                          <FaPlus className="text-primary" />
                          <span>Add Policy</span>
                        </div>
                      </CDropdownItem>
                      <CDropdownItem onClick={() => navigate('/policies')}>
                        <div className="d-flex align-items-center gap-2">
                          <FaEye className="text-success" />
                          <span>View Policies</span>
                        </div>
                      </CDropdownItem>
                    </CDropdownMenu>
                  </CDropdown>
                }
                chart={
                  <CChartBar
                    className="mt-3 mx-3"
                    style={{ height: '60px' }}
                    data={{
                      labels: monthLabels,
                      datasets: [
                        {
                          backgroundColor: 'rgba(255,255,255,.2)',
                          borderColor: 'rgba(255,255,255,.55)',
                          data: monthlyPolicies,
                          barPercentage: 0.6,
                        },
                      ],
                    }}
                    options={{
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: {
                        x: {
                          grid: { display: false, drawTicks: false },
                          ticks: { display: false },
                        },
                        y: {
                          grid: { display: false, drawTicks: false },
                          ticks: { display: false },
                        },
                      },
                    }}
                  />
                }
              />
            </CCol>
          </CRow>

          {/* Stats Cards - Responsive Grid */}
          <CRow className="mb-3 mb-md-4">
            <CCol xs={12} sm={6} md={4} lg={4} className="mb-3">
              <div className="d-flex align-items-center bg-info text-white p-3 rounded h-100 shadow-sm">
                <div className="me-3">
                  <CIcon icon={cilPeople} height={28} />
                </div>
                <div>
                  <div className=" fw-normal mb-1">Clients with Policy</div>
                  <div className="fs-4 fw-bold">{clientPolicy}</div>
                </div>
              </div>
            </CCol>

            <CCol xs={12} sm={6} md={4} lg={4} className="mb-3">
              <div className="d-flex align-items-center bg-warning text-white p-3 rounded h-100 shadow-sm">
                <div className="me-3">
                  <CIcon icon={cilCalendar} height={28} />
                </div>
                <div>
                  <div className="fs-6 fw-normal mb-1">Today's Appointments</div>
                  <div className="fs-4 fw-bold">{todayAppointments}</div>
                </div>
              </div>
            </CCol>

            <CCol xs={12} sm={12} md={4} lg={4} className="mb-3">
              <div className="d-flex align-items-center bg-danger text-white p-3 rounded h-100 shadow-sm">
                <div className="me-3">
                  <CIcon icon={cilBalanceScale} height={28} />
                </div>
                <div>
                  <div className="fs-6 fw-normal mb-1">Policies Renewing Today</div>
                  <div className="fs-4 fw-bold">{todayPolicies}</div>
                </div>
              </div>
            </CCol>
          </CRow>

          <div className="mt-4"> 
            <CRow>
              <CCol md={8}>
                <CCard>
                  <AppointmentCalendar/>
                </CCard>
              </CCol>

              <CCol md={4}>
                <CCard style={cardStyle}>
                  <PolarChartDasboard/>
                </CCard>
              </CCol>
            </CRow>
          </div>
        </>
      )}

      {/* admin dashboard */}
      {role === 'admin' && (
        <CRow className="mb-3 mb-md-4">
          {/* Total Invites */}
          <CCol xs={12} sm={6} md={6} lg={3} className="mb-3 mb-lg-0">
            <CWidgetStatsA
              className="h-100"
              color="info"
              title="Total Invites"
              value={totalInvites}
              action={
                <CDropdown alignment="end">
                  <CDropdownToggle color="transparent" caret={false} className="p-0">
                    <CIcon icon={cilOptions} className="text-white" />
                  </CDropdownToggle>
                  <CDropdownMenu>
                    <CDropdownItem onClick={() => navigate('/invitations')}>
                      <div className="d-flex align-items-center gap-2">
                        <FaEye className="text-success" />
                        <span>View Invites</span>
                      </div>
                    </CDropdownItem>
                  </CDropdownMenu>
                </CDropdown>
              }
              chart={
                <CChartLine
                  className="mt-3 mx-3"
                  style={{ height: '50px' }}
                  data={{
                    labels: monthLabels,
                    datasets: [
                      {
                        data: monthlyInvites,
                        borderColor: 'rgba(255,255,255,.55)',
                        backgroundColor: 'transparent',
                        tension: 0.4,
                      },
                    ],
                  }}
                  options={{
                    plugins: { legend: { display: false } },
                    maintainAspectRatio: false,
                    scales: {
                      x: {
                        display: false,
                        grid: { display: false },
                      },
                      y: {
                        display: false,
                        grid: { display: false },
                      },
                    },
                  }}
                />
              }
            />
          </CCol>

          {/* Total Approved Agents */}
          <CCol xs={12} sm={6} md={6} lg={3} className="mb-3 mb-lg-0">
            <CWidgetStatsA
              className="h-100"
              color="success"
              title="Approved Agents"
              value={totalApprovedAgents}
              action={
                <CDropdown alignment="end">
                  <CDropdownToggle color="transparent" caret={false} className="p-0">
                    <CIcon icon={cilOptions} className="text-white" />
                  </CDropdownToggle>
                  <CDropdownMenu>
                    <CDropdownItem onClick={() => navigate('/approved')}>
                      <div className="d-flex align-items-center gap-2">
                        <FaEye className="text-success" />
                        <span>View Agents</span>
                      </div>
                    </CDropdownItem>
                  </CDropdownMenu>
                </CDropdown>
              }
              chart={
                <CChartLine
                  className="mt-3 mx-3"
                  style={{ height: '50px' }}
                  data={{
                    labels: monthLabels,
                    datasets: [
                      {
                        data: monthlApprovedAgents,
                        borderColor: 'rgba(255,255,255,.55)',
                        backgroundColor: 'transparent',
                        tension: 0.4,
                      },
                    ],
                  }}
                  options={{
                    plugins: { legend: { display: false } },
                    maintainAspectRatio: false,
                    scales: {
                      x: {
                        display: false,
                        grid: { display: false },
                      },
                      y: {
                        display: false,
                        grid: { display: false },
                      },
                    },
                  }}
                />
              }
            />
          </CCol>

          {/* Total Suspended Agents */}
          <CCol xs={12} sm={6} md={6} lg={3} className="mb-3 mb-md-0">
            <CWidgetStatsA
              className="h-100"
              color="warning"
              title="Suspended Agents"
              value={totalSuspendedAgents}
              action={
                <CDropdown alignment="end">
                  <CDropdownToggle color="transparent" caret={false} className="p-0">
                    <CIcon icon={cilOptions} className="text-white" />
                  </CDropdownToggle>
                  <CDropdownMenu>
                    <CDropdownItem onClick={() => navigate('/suspended')}>
                      <div className="d-flex align-items-center gap-2">
                        <FaEye className="text-success" />
                        <span>View Agents</span>
                      </div>
                    </CDropdownItem>
                  </CDropdownMenu>
                </CDropdown>
              }
              chart={
                <CChartLine
                  className="mt-3 mx-3"
                  style={{ height: '50px' }}
                  data={{
                    labels: monthLabels,
                    datasets: [
                      {
                        data: monthlSuspendedAgents,
                        borderColor: 'rgba(255,255,255,.55)',
                        backgroundColor: 'transparent',
                        tension: 0.4,
                      },
                    ],
                  }}
                  options={{
                    plugins: { legend: { display: false } },
                    maintainAspectRatio: false,
                    scales: {
                      x: {
                        display: false,
                        grid: { display: false },
                      },
                      y: {
                        display: false,
                        grid: { display: false },
                      },
                    },
                  }}
                />
              }
            />
          </CCol>

          {/* Total Denied Agents */}
          <CCol xs={12} sm={6} md={6} lg={3} className="mb-3 mb-md-0">
            <CWidgetStatsA
              className="h-100"
              color="danger"
              title="Denied Agents"
              value={totalDeniedAgents}
              action={
                <CDropdown alignment="end">
                  <CDropdownToggle color="transparent" caret={false} className="p-0">
                    <CIcon icon={cilOptions} className="text-white" />
                  </CDropdownToggle>
                  <CDropdownMenu>
                    <CDropdownItem onClick={() => navigate('/denied')}>
                      <div className="d-flex align-items-center gap-2">
                        <FaEye className="text-success" />
                        <span>View Agents</span>
                      </div>
                    </CDropdownItem>
                  </CDropdownMenu>
                </CDropdown>
              }
              chart={
                <CChartLine
                  className="mt-3 mx-3"
                  style={{ height: '50px' }}
                  data={{
                    labels: monthLabels,
                    datasets: [
                      {
                        data: monthlyDeniedAgents,
                        borderColor: 'rgba(255,255,255,.55)',
                        backgroundColor: 'transparent',
                        tension: 0.4,
                      },
                    ],
                  }}
                  options={{
                    plugins: { legend: { display: false } },
                    maintainAspectRatio: false,
                    scales: {
                      x: {
                        display: false,
                        grid: { display: false },
                      },
                      y: {
                        display: false,
                        grid: { display: false },
                      },
                    },
                  }}
                />
              }
            />
          </CCol>
        </CRow>
      )}
    </>
  )
}

export default Dashboard
