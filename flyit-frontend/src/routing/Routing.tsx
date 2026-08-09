import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from '../pages/Home'
import { ROUTES } from './constants'
import SearchFlights from '../pages/SearchFlights'

const Routing:React.FC = () => {
  return (
    <Routes>
        <Route index element={<Home/>}></Route>
        <Route path={ROUTES.SEARCH_FLIGHTS} element={<SearchFlights/>}/>
    </Routes>
  )
}

export default Routing