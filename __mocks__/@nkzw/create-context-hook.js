// Mock for @nkzw/create-context-hook
const React = require('react');

module.exports = function createContextHook(initialValue) {
  const Context = React.createContext(initialValue);
  
  const useHook = () => {
    const value = React.useContext(Context);
    if (!value) {
      throw new Error('Hook must be used within Provider');
    }
    return value;
  };
  
  return [Context, useHook];
};

module.exports.default = module.exports;
