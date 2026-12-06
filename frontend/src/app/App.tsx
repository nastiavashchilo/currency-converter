import {createBrowserRouter, RouterProvider} from 'react-router-dom';
import Converter from '../pages/Converter/converter';
import Rates from '../pages/Rates/rates';
import Layout from '../components/Layout/layout';

const router = createBrowserRouter([
    {
        path: '/',
        element: <Layout/>,
        children: [
            {
                index: true,
                element: <Converter />
            },
            {
                path: 'rates',
                element: <Rates />
            }
        ]
    }
]) ;

function App() {
  return (
    <RouterProvider router={router}/>
  )
}

export default App
