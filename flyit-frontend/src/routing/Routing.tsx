import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from '../pages/Home'
import { ROUTES } from './constants'
import SearchFlights from '../pages/SearchFlights'
import { RoleRoute } from '../components/auth/RoleRoute'
import Login from '../pages/auth/Login'
import OwnerDashboard from '../pages/admin/OwnerDashboard'
import Signup from '../pages/auth/Signup'
import AdminLayout from '../components/layout/AdminLayout'
import MyAirlineDetail from '../pages/admin/MyAirlineDetail'
import Aircrafts from '../pages/admin/Aircrafts'
import AirlineOperations from '../pages/admin/AirlineOperations'
import FlightDetails from '../pages/admin/FlightDetails'
import BookFlight from '../pages/booking/BookFlight'
import MyBookings from '../pages/booking/MyBookings'
import ManageBooking from '../pages/booking/ManageBooking'
import Profile from '../pages/user/Profile'
import SystemAdminPanel from '../pages/admin/SystemAdminPanel'
import LocationsManagement from '../pages/admin/LocationsManagement'

const Routing: React.FC = () => {
  return (
    <Routes>
      <Route index element={<Home />}></Route>
      <Route path={ROUTES.SEARCH_FLIGHTS} element={<SearchFlights />} />
      <Route path={ROUTES.BOOK_FLIGHT} element={<BookFlight />} />
      <Route path={ROUTES.MY_BOOKINGS} element={<MyBookings />} />
      <Route path={ROUTES.MANAGE_BOOKING} element={<ManageBooking />} />
      <Route path={ROUTES.PROFILE} element={<Profile />} />

      <Route path={ROUTES.LOGIN} element={<Login />} />
      <Route path={ROUTES.SIGNUP} element={<Signup />} />

      {/* 
        SDE-2 React Concept: Nested Route Guards
        Instead of wrapping every single private page in a <RoleRoute>, we wrap 
        a generic <Route> block. The RoleRoute component will run its checks. 
        If it passes, it renders its <Outlet />, which tells React Router to 
        proceed and render the child routes inside of it! 
      */}
      <Route element={<RoleRoute allowedRole='ROLE_AIRLINE_OWNER' />}>
        {/* All routes inside this block are protected and require the OWNER role! */}
        <Route element={<AdminLayout />}>
          {/* The sub-pages that render inside the Outlet */}
          <Route path={ROUTES.OWNER_DASHBOARD} element={<OwnerDashboard />} />

          <Route path={ROUTES.AIRCRAFT_MANAGEMENT} element={<Aircrafts />} />
          <Route path={ROUTES.AIRLINE_DETAILS} element={<MyAirlineDetail />} />

          <Route path={ROUTES.AIRLINE_OPERATIONS}>
            {/* The `index` route renders when exactly at /admin/airline-operations */}
            <Route index element={<AirlineOperations />} />

            {/* This nested route renders at /admin/airline-operations/:id */}
            <Route path={ROUTES.FLIGHT_DETAILS} element={<FlightDetails />} />
          </Route>

        </Route>

      </Route>

      <Route element={<RoleRoute allowedRole='ROLE_SYSTEM_ADMIN' />}>
        <Route element={<AdminLayout />}>
          <Route path={ROUTES.SYSTEM_ADMIN} element={<SystemAdminPanel />} />
          <Route path={ROUTES.LOCATIONS_MANAGEMENT} element={<LocationsManagement />} />
        </Route>
      </Route>
    </Routes >
  )
}

export default Routing