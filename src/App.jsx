import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import PreRegister from "./components/PreRegister";
import Login from "./components/Login";
import Aboutus from "./components/Aboutus";
import Contact from "./components/Contact";
import News from "./components/News";
import Admin from "./components/Admin";

function App() {
  return (
    <div>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/PreRegister" element={<PreRegister />} />
          <Route path="/Login" element={<Login />} />
          <Route path="/Aboutus" element={<Aboutus />} />
          <Route path="/Contact" element={<Contact />} />
          <Route path="/News" element={<News />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;