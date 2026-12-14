import React, { Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./Pages/Homepage/Home";
import MainLayout from "./Layout/MainLayout";
import DashboardLayout from "./Layout/DashboardLayout";
import PrivateRoute from "./routes/PrivateRoute";
import Login from "./Pages/LoginPage/Login";
import Register from "./Pages/RegisterPage/Register";
import LoadingScreen from "./Components/LoadingScreen";

// Dashboard pages load on demand so the first paint stays light.
const DailyCalculation = React.lazy(() =>
  import("./Pages/DashboardPage/DailyCalculation/DailyCalculation")
);
const DailyNetExpense = React.lazy(() =>
  import("./Pages/DashboardPage/DailyNetExpense/DailyNetExpense")
);
const DailySale = React.lazy(() =>
  import("./Pages/DashboardPage/DailySale/DailySale")
);
const SalesmanOrder = React.lazy(() =>
  import("./Pages/DashboardPage/SalesmanOrder/SalesmanOrder")
);
const AddFoodItem = React.lazy(() =>
  import("./Pages/DashboardPage/AddFoodItem/AddFoodItem")
);
const ManageItemsIngredients = React.lazy(() =>
  import("./Pages/DashboardPage/ManageItemsIngredients/ManageItemsIngredients")
);

const lazy = (Page) => (
  <Suspense fallback={<LoadingScreen variant="full" />}>
    <Page />
  </Suspense>
);

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
      </Route>
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={lazy(DailyCalculation)} />
        <Route path="daily-calculation" element={lazy(DailyCalculation)} />
        <Route path="daily-net-expense" element={lazy(DailyNetExpense)} />
        <Route path="daily-sale" element={lazy(DailySale)} />
        <Route path="salesman-order" element={lazy(SalesmanOrder)} />
        <Route path="add-food-item" element={lazy(AddFoodItem)} />
        <Route
          path="manage-items-ingredients"
          element={lazy(ManageItemsIngredients)}
        />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
