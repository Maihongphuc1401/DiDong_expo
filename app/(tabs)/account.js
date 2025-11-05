// app/(tabs)/account.js
import React, { useContext } from "react";
import { AppContext } from "../../hook/Appcontext";
import Profile from "../../components/Profile";
import ProfileNoLogin from "../../components/ProfileNoLogin";

export default function Account() {
  const { user } = useContext(AppContext);

  return user ? <Profile /> : <ProfileNoLogin />;
}
