// Mock for @expo/vector-icons
const React = require('react');

const createIconMock = (name) => {
  return React.forwardRef((props, ref) => {
    return React.createElement('View', { ref, ...props }, null);
  });
};

module.exports = {
  MaterialIcons: createIconMock('MaterialIcons'),
  MaterialCommunityIcons: createIconMock('MaterialCommunityIcons'),
  FontAwesome: createIconMock('FontAwesome'),
  FontAwesome5: createIconMock('FontAwesome5'),
  Feather: createIconMock('Feather'),
  AntDesign: createIconMock('AntDesign'),
  Ionicons: createIconMock('Ionicons'),
  FontAwesome5Pro: createIconMock('FontAwesome5Pro'),
  default: createIconMock('default'),
};
