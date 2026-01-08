import React, { useState, useEffect } from 'react'
import axios from 'axios'
import {
  CRow,
  CCol,
  CForm,
  CFormLabel,
  CFormInput,
  CNav,
  CNavItem,
  CNavLink,
  CTabContent,
  CTabPane,
  CButton,
  CAvatar,
  CInputGroupText,
  CInputGroup,
  CContainer,
} from '@coreui/react'
import { cilLockLocked, cilUser } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/solid'
import Swal from 'sweetalert2'

const API_URL = import.meta.env.VITE_API_URL

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('info')
  const [editMode, setEditMode] = useState(false)
  const [editPasswordMode, setEditPasswordMode] = useState(false)
const [loading , setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false
  })
  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [user, setUser] = useState({
    name: '',
    email: '',
    role: '',
    joinedDate: '',
    profileImage:
      'https://cdn-icons-png.flaticon.com/512/3177/3177440.png',
  })

  const [editUser, setEditUser] = useState({})

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('token')
        const res = await axios.get(`${API_URL}/auth/get-user-profile`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        const userData = {
          name: res.data.user.name,
          email: res.data.user.email,
          role: res.data.user.role,
          joinedDate: res.data.user.createdAt || '—',
          profileImage:
            'https://img.freepik.com/free-vector/user-blue-gradient_78370-4692.jpg?semt=ais_hybrid&w=740&q=80',
        }

        setUser(userData)
        setEditUser(userData)
      } catch (err) {
        console.error('Error fetching user profile:', err)
      }
    }
    fetchUser()
  }, [])

  const handleChange = (e) => {
    setEditUser({ ...editUser, [e.target.name]: e.target.value })
  }

  const handleCancel = () => {
    setEditUser({ ...user })
    setEditMode(false)
  }
 
  const isValidPassword = (password) => {
    const regex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@.#$!%*?&])[A-Za-z\d@.#$!%*?&]{8,}$/
    return regex.test(password)
  }

  const handleSave = async () => {
     setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await axios.put(
        `${API_URL}/auth/edit-user-profile`,
        { name: editUser.name, email: editUser.email },
        { headers: { Authorization: `Bearer ${token}` } },
      )

      Swal.fire({
        icon: 'success',
        title: 'Profile updated!',
        text: res.data.message,
        timer: 2000,
        showConfirmButton: false,
      })

      setUser({ ...editUser })
      setEditMode(false)
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Update failed',
        text: err.response?.data?.message || 'Something went wrong.',
      })
    } finally{
       setLoading(false)
    }
  }

  const handlePasswordSave = async () => {
    if (!formData.oldPassword || !formData.newPassword || !formData.confirmPassword) {
      return Swal.fire('Error', 'All fields are required.', 'error')
    }
 setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await axios.put(
        `${API_URL}/auth/update-user-password`,
        {
          oldPassword: formData.oldPassword,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      )

      Swal.fire('Success', res.data.message, 'success')
      setFormData({ oldPassword: '', newPassword: '', confirmPassword: '' })
      setEditPasswordMode(false)
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to change password.', 'error')
    } finally {
       setLoading(false)
    }
  }

  const togglePasswordVisibility = (field) => {
    setShowPassword(prev => ({
      ...prev,
      [field]: !prev[field]
    }))
  }

  return (
    <CContainer className="py-3 py-md-4">
      <div className="card shadow-lg border-0 rounded-4">
        <div className="card-body p-3 p-md-4">

          {/* HEADER - Responsive */}
          <div className="row align-items-center mb-4">
            <div className="col-12 col-sm-auto text-center mb-3 mb-sm-0">
              <CAvatar
                src={user.profileImage}
                size="xl"
                className="border border-3 border-primary shadow"
                shape="rounded-circle"
              />
            </div>

            <div className="col-12 col-sm text-center text-sm-start">
              <h2 className="fs-4 fs-md-3 fw-semibold mb-1 text-capitalize">{user.name}</h2>
              <p className="text-muted mb-1 small">{user.email}</p>
              <p className="text-primary text-capitalize fw-semibold small mb-0">
                {user.role}
              </p>
            </div>
          </div>

          {/* TABS - Responsive */}
          <CNav variant="tabs" role="tablist" className="flex-column flex-sm-row">
            <CNavItem className="mb-2 mb-sm-0">
              <CNavLink 
                active={activeTab === "info"} 
                onClick={() => setActiveTab("info")}
                className="text-center text-sm-start"
              >
                Personal Info
              </CNavLink>
            </CNavItem>

            <CNavItem>
              <CNavLink 
                active={activeTab === "password"} 
                onClick={() => setActiveTab("password")}
                className="text-center text-sm-start"
              >
                Change Password
              </CNavLink>
            </CNavItem>
          </CNav>

          {/* TAB CONTENT */}
          <CTabContent className="mt-4">

            {/* PERSONAL INFO TAB */}
            <CTabPane visible={activeTab === "info"}>
              <CForm>
                <div className="row g-3 g-md-4">
                  <div className="col-12 col-md-6">
                    <CFormLabel className="fw-semibold">Name</CFormLabel>
                    <CInputGroup>
                      <CInputGroupText className="bg-primary text-white">
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput
                        type="text"
                        name="name"
                        value={editMode ? editUser.name : user.name}
                        disabled={!editMode}
                        maxLength={40}
                        onChange={handleChange}
                      />
                    </CInputGroup>
                  </div>

                  <div className="col-12 col-md-6">
                    <CFormLabel className="fw-semibold">Email</CFormLabel>
                    <CInputGroup>
                      <CInputGroupText className="bg-primary text-white">@</CInputGroupText>
                      <CFormInput
                        type="email"
                        name="email"
                        value={editMode ? editUser.email : user.email}
                        disabled={!editMode}
                        maxLength={40}
                        onChange={handleChange}
                      />
                    </CInputGroup>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2 gap-md-3 mt-4">
                  {!editMode ? (
                    <CButton color="primary" className="px-3 px-md-4" onClick={() => setEditMode(true)}>
                      Edit
                    </CButton>
                  ) : (
                    <>
                      <CButton color="secondary" className="px-3 px-md-4" onClick={handleCancel}>
                        Cancel
                      </CButton>
                      <CButton
                       color="success"
                        disabled={loading} 
                      className="px-3 text-white px-md-4"
                       onClick={handleSave}>
                       {loading ? (
                        <>
                          <span
                            className="spinner-border spinner-border-sm me-2"                            
                            aria-hidden="true"
                          ></span>
                          Saving...
                        </>
                      ) : (
                        'Save'
                      )}
                      </CButton>
                    </>
                  )}
                </div>
              </CForm>
            </CTabPane>

            {/* PASSWORD TAB */}
            <CTabPane visible={activeTab === "password"}>
              <CForm>
                <div className="row g-3 g-md-4">
                  {/* Old Password */}
                  <div className="col-12 col-md-4">
                    <CFormLabel className="fw-semibold">Old Password</CFormLabel>
                    <CInputGroup className="position-relative">
                      <CInputGroupText className="bg-primary text-white">
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type={showPassword.oldPassword ? "text" : "password"}
                        name="oldPassword"
                        placeholder="Old Password"
                        value={formData.oldPassword}
                        disabled={!editPasswordMode}
                        onChange={(e) =>
                          setFormData({ ...formData, oldPassword: e.target.value })
                        }
                        className="pe-5"
                      />
                      {editPasswordMode && (
                        <button
                          type="button"
                          className="btn btn-outline-secondary bg-transparent border-0 position-absolute end-0 top-50 translate-middle-y me-3"
                          style={{ zIndex: 5, cursor: 'pointer' }}
                          onClick={() => togglePasswordVisibility('oldPassword')}
                          aria-label={showPassword.oldPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword.oldPassword ? (
                            <EyeSlashIcon className="text-primary" style={{ width: '20px', height: '20px' }} />
                          ) : (
                            <EyeIcon className="text-primary" style={{ width: '20px', height: '20px' }} />
                          )}
                        </button>
                      )}
                    </CInputGroup>
                    {editPasswordMode && !formData.oldPassword && (
                      <div className="text-danger small mt-1 ms-1">
                        Please enter old password first
                      </div>
                    )}
                  </div>

                  {/* New Password */}
                  <div className="col-12 col-md-4">
                    <CFormLabel className="fw-semibold">New Password</CFormLabel>
                    <CInputGroup className="position-relative">
                      <CInputGroupText className="bg-primary text-white">
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type={showPassword.newPassword ? "text" : "password"}
                        name="newPassword"
                        placeholder="New Password"
                        value={formData.newPassword}
                        disabled={!editPasswordMode}
                        onChange={(e) =>
                          setFormData({ ...formData, newPassword: e.target.value })
                        }
                        className="pe-5"
                      />
                      {editPasswordMode && (
                        <button
                          type="button"
                          className="btn btn-outline-secondary bg-transparent border-0 position-absolute end-0 top-50 translate-middle-y me-3"
                          style={{ zIndex: 5, cursor: 'pointer' }}
                          onClick={() => togglePasswordVisibility('newPassword')}
                          aria-label={showPassword.newPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword.newPassword ? (
                            <EyeSlashIcon className="text-primary" style={{ width: '20px', height: '20px' }} />
                          ) : (
                            <EyeIcon className="text-primary" style={{ width: '20px', height: '20px' }} />
                          )}
                        </button>
                      )}
                    </CInputGroup>
                    {editPasswordMode && formData.newPassword && !isValidPassword(formData.newPassword) && (
                      <div className="text-danger small mt-1 ms-1">
                        Password must be at least 8 characters with letters, numbers, and special characters.
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="col-12 col-md-4">
                    <CFormLabel className="fw-semibold">Confirm Password</CFormLabel>
                    <CInputGroup className="position-relative">
                      <CInputGroupText className="bg-primary text-white">
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type={showPassword.confirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        placeholder="Confirm Password"
                        value={formData.confirmPassword}
                        disabled={!editPasswordMode}
                        onChange={(e) =>
                          setFormData({ ...formData, confirmPassword: e.target.value })
                        }
                        className="pe-5"
                      />
                      {editPasswordMode && (
                        <button
                          type="button"
                          className="btn btn-outline-secondary bg-transparent border-0 position-absolute end-0 top-50 translate-middle-y me-3"
                          style={{ zIndex: 5, cursor: 'pointer' }}
                          onClick={() => togglePasswordVisibility('confirmPassword')}
                          aria-label={showPassword.confirmPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword.confirmPassword ? (
                            <EyeSlashIcon className="text-primary" style={{ width: '20px', height: '20px' }} />
                          ) : (
                            <EyeIcon className="text-primary" style={{ width: '20px', height: '20px' }} />
                          )}
                        </button>
                      )}
                    </CInputGroup>
                    {editPasswordMode && formData.confirmPassword && formData.newPassword !== formData.confirmPassword && (
                      <div className="text-danger small mt-1 ms-1">
                        Passwords do not match
                      </div>
                    )}
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2 gap-md-3 mt-4">
                  {!editPasswordMode ? (
                    <CButton color="primary" className="px-3 px-md-4" onClick={() => setEditPasswordMode(true)}>
                      Edit
                    </CButton>
                  ) : (
                    <>
                      <CButton
                        color="secondary"
                        className="px-3 px-md-4"
                        onClick={() => {
                          setEditPasswordMode(false)
                          setFormData({ oldPassword: "", newPassword: "", confirmPassword: "" })
                          setShowPassword({
                            oldPassword: false,
                            newPassword: false,
                            confirmPassword: false
                          })
                        }}
                      >
                        Cancel
                      </CButton>

                      <CButton
                        color="success"
                        className="px-3 text-white px-md-4"
                        onClick={handlePasswordSave}
                        disabled={
                          loading ||
                          !formData.oldPassword ||
                          !formData.newPassword ||
                          !formData.confirmPassword ||
                          !isValidPassword(formData.newPassword) ||
                          formData.newPassword !== formData.confirmPassword
                        }
                      >
                        {loading ? (
                        <>
                          <span
                            className="spinner-border spinner-border-sm me-2"
                       
                            aria-hidden="true"
                          ></span>
                          Saving
                        </>
                      ) : (
                        'Save'
                      )}
                      </CButton>
                    </>
                  )}
                </div>
              </CForm>
            </CTabPane>
          </CTabContent>
        </div>
      </div>
    </CContainer>
  )
}

export default ProfilePage