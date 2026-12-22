import { tail } from "ramda";

const Section = ({ children }) => {
  return (
    <div className="grid grid-cols-1 grid-rows-2 gap-4 sm:grid-cols-2 sm:grid-rows-1">
      {children}
      <div className="grid-cols-layout grid justify-items-center">
        <div className="overflow-x-hidden overflow-y-scroll">
          {tail(children)}
        </div>
      </div>
    </div>
  );
};
export default Section;
