import { lazy, Suspense, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Route, Switch } from "react-router-dom";
import { restoreUser } from "./store/session";
import GuestButton from "./components/Brand/GuestButton";
import Footer from "./components/Footer/Footer";
import Landing from "./components/Landing";
import Navigation from "./components/Navigation";
import Notice from "./components/Notice";

const SpotPage = lazy(() => import("./components/SpotPage"));
const SpotForm = lazy(() => import("./components/SpotForm"));
const EditSpot = lazy(() => import("./components/SpotForm").then((m) => ({ default: m.EditSpot })));
const ManageSpots = lazy(() => import("./components/Manage/ManageSpots"));
const ManageReviews = lazy(() => import("./components/Manage/ManageReviews"));
const ManageBookings = lazy(() => import("./components/Manage/ManageBookings"));

const Private = ({ isLoaded, children, ...route }) => {
  const user = useSelector((state) => state.session.user);
  return (
    <Route {...route}>
      {user
        ? children
        : isLoaded && (
            <main id="main" className="page">
              <Notice title="Log in to see this page" action={<GuestButton>Continue as guest</GuestButton>}>
                Or use the menu at the top to log in to your account.
              </Notice>
            </main>
          )}
    </Route>
  );
};

function App() {
  const dispatch = useDispatch();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // If the session check fails, carry on signed out instead of a blank page.
    dispatch(restoreUser())
      .catch(() => {})
      .finally(() => setIsLoaded(true));
  }, [dispatch]);

  return (
    <>
      <Navigation isLoaded={isLoaded} />
      <Suspense fallback={<main id="main" className="page" aria-busy="true" />}>
        <Switch>
          <Route exact path="/"><Landing /></Route>
          <Private exact path="/spots/new" isLoaded={isLoaded}><SpotForm /></Private>
          <Private exact path="/spots/current" isLoaded={isLoaded}><ManageSpots /></Private>
          <Private exact path="/spots/:spotId/edit" isLoaded={isLoaded}><EditSpot /></Private>
          <Private exact path="/reviews/current" isLoaded={isLoaded}><ManageReviews /></Private>
          <Private exact path="/bookings/current" isLoaded={isLoaded}><ManageBookings /></Private>
          <Route exact path="/spots/:spotId"><SpotPage /></Route>
          <Route>
            <main id="main" className="page">
              <Notice title="That page isn't in this universe" action={<Link className="button primary" to="/">See all stays</Link>} />
            </main>
          </Route>
        </Switch>
      </Suspense>
      <Footer />
    </>
  );
}

export default App;
