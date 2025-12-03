import { useEffect } from 'react';

function useOnClickOutside(ref, handler) {
  useEffect(
    () => {
      const listener = (event) => {
        // Do nothing if clicking ref's element or descendent elements
        if (!ref.current || ref.current.contains(event.target)) {
          return;
        }
        handler(event);
      };

      // Add the listener
      document.addEventListener("mousedown", listener);
      document.addEventListener("touchstart", listener);

      // Cleanup function to remove the listener
      return () => {
        document.removeEventListener("mousedown", listener);
        document.removeEventListener("touchstart", listener);
      };
    },
    // Add ref and handler to the dependency array
    // This ensures an up-to-date handler function
    [ref, handler]
  );
}

export default useOnClickOutside;