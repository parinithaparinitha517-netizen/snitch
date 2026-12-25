import { createBrowserRouter } from "react-router";
import Register from "./feauture/auth/pages/Register.jsx";
import Login from "./feauture/auth/pages/Login.jsx";
import CreateProduct from "./feauture/product/pages/createProduct.jsx";
import Dashboard from "./feauture/product/pages/Dashboard.jsx";

const routes = createBrowserRouter([
  {
    path: "/",
    element: <h1>Helloooooo!!!</h1>,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/seller",
    children: [
      {
        path: "create-product",
        element: <CreateProduct />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
    ],
  }
]);


export { routes };
