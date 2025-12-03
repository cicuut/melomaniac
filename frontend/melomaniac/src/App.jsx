import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/landing.jsx";
import Login from "./pages/login.jsx";
import Signup from "./pages/signup.jsx";
import Home from "./pages/home.jsx";
import New from "./pages/new.jsx";

import EditNote from "./pages/edit.jsx";
import Shownotes from "./pages/shownotes.jsx";

import Layout from "./layout.jsx";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rute-rute ini tidak memiliki layout/sidebar */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Semua rute di dalam sini akan memiliki layout/sidebar */}
        <Route path="/home" element={<Layout />}>
          {/* Rute index (ditampilkan di /home) */}
          <Route index element={<Home />} />{" "}
          
          {/* Rute anak (sekarang sudah relatif) */}
          <Route path="new" element={<New />} />
          <Route path="edit/:id" element={<EditNote />} />
          <Route path="notes/:id" element={<Shownotes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;