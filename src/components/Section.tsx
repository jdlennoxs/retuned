const Section = ({ children, bg }) => {
  return (
    <section className={`h-4/6 max-h-screen bg-${bg}`}>{children}</section>
  );
};

export default Section;
