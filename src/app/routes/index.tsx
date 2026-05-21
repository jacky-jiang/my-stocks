import { HomePage } from "../../pages/home/HomePage";
import IndexPage from "../../pages/index/IndexPage";

export const routes = [
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/investment",
    element: <IndexPage />,
  },
];
