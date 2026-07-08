export const commands = [
  {
    name: "widget",
    description: "Manage your Discord profile widget data.",
    type: 1,
    options: [
      {
        name: "setup",
        description: "Get the OAuth link for this widget app.",
        type: 1,
      },
      {
        name: "refresh",
        description: "Push the local widget data to your profile.",
        type: 1,
      },
      {
        name: "preview",
        description: "Preview the current local widget payload.",
        type: 1,
      },
    ],
  },
];

