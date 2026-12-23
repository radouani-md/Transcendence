


"use client";
import Link from "next/link"
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Profile } from "@/types/profile";
import { getMyProfile } from "@/lib/api/profile";
import { uploadAvatar, uploadCover, changeBio, changeUsername, changeEmail, changefullName, changePassword, DeleteAccont, RemoveCover, RemoveAvatar } from "@/lib/api/setting";
import ChangeAvatar from "@/components/setting/changeAvatar";
import ChangeCover from "@/components/setting/changeCover";
import { AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialog, AlertDialogTrigger, AlertDialogDescription, AlertDialogCancel, AlertDialogAction, AlertDialogFooter } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import SettingErrorPage from "@/components/setting/ErrorPage";
import {useAuth} from "@/context/AuthContext";
import SettingLoadingPage from "@/components/setting/loadingPage";

const Settings = () => {

  const [profile, setProfile] = useState<Profile | null>(null);
  const [fullName, setfullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [coverRemover, setCoverRemover] = useState<boolean>(false);
  const [avatarRemove, setAvatarRemove] = useState<boolean>(false);
  // updateAccessToken replaces the token after a password change.
  const { accessToken, updateAccessToken, isLoading: isAuthLoading } = useAuth();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {
    // let cancelled = false; chick
    setIsLoading(true);
    setError(null);
    async function LoadingData() {

      if (isAuthLoading) return;
      if (!accessToken) return;
      
      try {
        if (!accessToken) 
          return;
        let data: Profile;
        [data] = await Promise.all([
          getMyProfile(accessToken),
        ])

        setProfile(data);
        setUsername(data.username ?? "");
        setfullName(data.fullName ?? "");
        setEmail(data.email ?? "");
        setBio(data.bio ?? "");
        setIsLoading(false);
      } catch (error) {
        // if (cancelled) return; chick
        setError("Failed to load setting");

      } finally {
        // if (!cancelled) chick
          setIsLoading(false);

      }
    }
    LoadingData();

    // return() => { chick
    //   cancelled = true;
    // }


  }, [accessToken, isAuthLoading]);

  async function handleSaveChanges() {

    setIsSaving(true);
    // Token used below, it changes if the password changes.
    let currentToken = accessToken;
    try {
      if (avatarRemove)
        await RemoveAvatar(accessToken);
      else if (avatarFile)
        await uploadAvatar(accessToken, avatarFile);
      if (coverRemover)
        await RemoveCover(accessToken);
      else if (coverFile)
        await uploadCover(accessToken, coverFile);
      if (fullName && fullName !== profile?.fullName)
        await changefullName(accessToken, fullName)
      if (username && username !== profile?.username)
        await changeUsername(accessToken, username);
      if (bio && bio !== profile?.bio)
        await changeBio(accessToken, bio);
      if (email && email !== profile?.email)
        await changeEmail(accessToken, email)
      if (newPassword && currentPassword && newPassword === confirmPassword)
      {
        // SEC-07: the server closes all sessions and gives us a new one.
        const session = await changePassword(accessToken, currentPassword, newPassword, confirmPassword);
        // Use the new token for the next request.
        currentToken = session.accessToken;
        // Give the new token to the whole app.
        updateAccessToken(session.accessToken);
        // Empty the password fields.
        setCurrentPassword("");
        // Empty the new password.
        setNewPassword("");
        // Empty the confirmation.
        setConfirmPassword("");
      }

      // The old token does not work any more after a password change.
      const updatedProfile = await getMyProfile(currentToken)
      setProfile(updatedProfile);
      setAvatarFile(null);
      setCoverFile(null);
      setIsSaving(false);
    } catch (error) {
      console.error("Failed to save changes:", error);
      setIsSaving(false);
      return (false);
    } finally {
      setIsSaving(false);
    }
    return (true);
  }


  async function handleDeleteAccount() {
    const confirmed = window.confirm(
      " Are you sure you want to delete your account?"
    );

    if (!confirmed) return;

    try {
      await DeleteAccont(accessToken);

      window.location.replace("/login");
    } catch (error) {
      console.error("Failed to delete account:", error);
      alert("Failed to delete account");
    }
  }


  return (
    <>
      {isLoading ? (
        <SettingLoadingPage />
      ) : error ? (
        <SettingErrorPage />
      )
      : (
      <div className="space-y-4 bg-[#ffffff]">
        <Link
          href="/profile"
          className="inline-block bg-[#DBEAFE] pb-3 p-2 text-[#080909] hover:underline rounded-3xl"
        >
          ← Back to Customer Profile
        </Link>
        <Card className="mr-4 ml-4 bg-[#ffffff]">
          <CardHeader className="mr-8 ml-8 font-bold">
         
          </CardHeader>
          <CardContent className="mr-8 ml-8">

            <div className="relative">
              {/* cover */}
              <ChangeCover profile={profile} setConverFile={setCoverFile} coverRemover={coverRemover} setCoverRemover={setCoverRemover} />

              {/* avatar */}
              <ChangeAvatar profile={profile} setAvatarFile={setAvatarFile} avatarRemove={avatarRemove} setAvatarRemove={setAvatarRemove} />

            </div>

            <div className="h-12" />

          {/* Full Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-2 ">
              <Label htmlFor="fullName" className="font-bold">Full Name</Label>

                <Input
                  id="fullName"
                  type="text"
                  placeholder="Enter fullName"
                  value={fullName}
                  onChange={(event) => setfullName(event.target.value)}
                  className="py-6 bg-[#F3F5F9] border-[#DAE0E8]"
                />
              </div>

              {/* Username */}
              <div className="space-y-2">

                <Label htmlFor="username" className="font-bold">Username</Label>

                <Input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="py-6 bg-[#F3F5F9] border-[#DAE0E8]"
                />

              </div>
            </div>

            {/* Email */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="email" className="font-bold">Email</Label>
              <Input
                id="email"
                type="text"
                placeholder="Enter email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="py-6 bg-[#F3F5F9] border-[#DAE0E8]"
              />
            </div>

            {/* Bio */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="bio" className="font-bold">Bio</Label>
              <Textarea
                id="bio"
                placeholder="Enter Bio..."
                value={bio}
                maxLength={160}
                onChange={(event) => setBio(event.target.value)}
                className="min-h-[80px]  bg-[#F3F5F9] border-[#DAE0E8] pt-3"
              />
              <p className="text-xs text-gray-500 text-right">
                {bio.length} / 160
              </p>
            </div>

            {/* Current Password */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="CurrentPassword" className="font-bold">Current Password</Label>
              <div className="flex">
                <Input
                  id="CurrentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  placeholder="Enter Current Password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  className="py-5 bg-[#F3F5F9] border-[#DAE0E8]"
                />

                <Button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-18 ml-auto  text-gray-500 hover:text-[#0055FF]"
                  aria-label={showCurrentPassword ? "Hide password" : "Show password"}
                >
                  {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </Button>
              </div>
            </div>

            {/* New Password */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="NewPassword" className="font-bold">New Password</Label>
              <div className="flex">
                <Input
                  id="NewPassword"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Enter New Password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="py-5 bg-[#F3F5F9] border-[#DAE0E8]"
                />

                <Button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-18   text-gray-500 hover:text-[#0055FF]"
                  aria-label={showNewPassword ? "Hide password" : "Show password"}
                >
                  {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </Button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="ConfirmPassword" className="font-bold">Confirm Password</Label>
              <div className="flex">
                <Input
                  id="ConfirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Enter Confirm Password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="py-5 bg-[#F3F5F9] border-[#DAE0E8]"
                />

                <Button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-18   text-gray-500 hover:text-[#0055FF]"
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </Button>
              </div>
            </div>
          </CardContent>


          <div className="h-12" />

          {/* Save Change and remove Accont */}
          <CardFooter className="flex justify-between text-[#DAE0E8]">

            {/* Remove Accont */}
            <AlertDialog>
              <AlertDialogTrigger render={
                <Button
                  type="button"
                  className="text-[#f2f2f2] bg-[#f5102b] hover:bg-[#e40f0f]"
                >
                  Delete Accont
                </Button>
              } />

              <AlertDialogContent className="bg-[#F3F5F9]">
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Are you sure?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone.
                    Your account will be permanently deleted.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    className="bg-red-600 text-white hover:bg-red-700"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>



            {/* Save Change */}
            <Dialog
              open={saveDialogOpen}
              onOpenChange={(open) => {
                if (!isSaving)
                  setSaveDialogOpen(open);
              }}
            >
              <DialogTrigger render={
                <Button
                  type="button"
                  className="text-[#f2f2f2] bg-[#0055FF] hover:bg-[#0044CC]"
                >
                  Save Changes
                </Button>
              } />

              <DialogContent className="bg-[#F3F5F9]">
                <DialogHeader>
                  <DialogTitle>
                    Save Profile Changes?
                  </DialogTitle>
                  <DialogDescription>
                    Are you sure you want to save your profile changes?
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose render={
                    <Button variant="outline" disabled={isSaving}>
                      Cancel
                    </Button>
                  } />

                  <Button
                    type="button"
                    disabled={isSaving}
                    onClick={async () => {
                      const success = await handleSaveChanges();
                      if (success) {
                        setSaveDialogOpen(false);
                      }
                    }}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                  >
                    {isSaving ? "Saving..." : "Confirm Save"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

          </CardFooter>

        </Card>
        
      </div>
      )}
    </>
  );
};

export default Settings;