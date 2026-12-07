// A laptop frame. On narrow screens CSS drops the frame and the contents fill the screen.
const Laptop = ({ children }) => (
  <div className="laptop">
    <div className="laptop-screen">
      <span className="laptop-camera" aria-hidden="true" />
      <div className="laptop-desktop">{children}</div>
    </div>
    <div className="laptop-base" aria-hidden="true" />
  </div>
);

export default Laptop;
