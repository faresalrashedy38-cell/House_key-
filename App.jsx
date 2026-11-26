import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Search from './pages/Search';
import PropertyDetails from './pages/PropertyDetails';
import Compare from './pages/Compare';
import Register from './pages/Register';
import Login from './pages/Login';
import Account from './pages/Account';
import Estimator from './pages/Estimator';
import AddListing from './pages/AddListing';
import PriceWarning from './pages/PriceWarning';
import MyListings from './pages/MyListings';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

// Page order follows the user journey on the design canvas (1 → 12).
export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />                              {/* 1 */}
        <Route path="/search" element={<Search />} />                      {/* 2 */}
        <Route path="/property/:id" element={<PropertyDetails />} />       {/* 3 */}
        <Route path="/compare" element={<Compare />} />                    {/* 4 */}
        <Route path="/register" element={<Register />} />                  {/* 5 */}
        <Route path="/login" element={<Login />} />                        {/* 6 */}
        <Route path="/account" element={<Account />} />                    {/* 7 */}
        <Route path="/estimate" element={<Estimator />} />                 {/* 8 */}
        <Route path="/list-property" element={<AddListing />} />           {/* 9 */}
        <Route path="/price-warnings" element={<PriceWarning />} />        {/* 10 */}
        <Route path="/my-listings" element={<MyListings />} />             {/* 11 */}
        <Route path="/admin" element={<Admin />} />                        {/* 12 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
