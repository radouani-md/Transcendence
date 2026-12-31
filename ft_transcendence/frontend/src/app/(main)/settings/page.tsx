"use client";
import Link from "next/link"
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea"
import { toast } from "react-toastify";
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
import { uploadAvatar, uploadCover, changeBio, changeUsername, changeEmail, changefullName, changePassword, DeleteAccontAuth, RemoveCover, RemoveAvatar } from "@/lib/api/setting";
import ChangeAvatar from "@/components/setting/changeAvatar";
import ChangeCover from "@/components/setting/changeCover";
import TwoFactorSettings from "@/components/setting/TwoFactorSettings"; // 2FA: 2FA section of the settings page
import { getTwoFactorStatus } from "@/lib/api/twoFactor"; // 2FA: reads if 2FA is on or off
import { AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialog, AlertDialogTrigger, AlertDialogDescription, AlertDialogCancel, AlertDialogAction, AlertDialogFooter } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import SettingErrorPage from "@/components/setting/ErrorPage";
import {useAuth} from "@/context/AuthContext";
import SettingLoadingPage from "@/components/setting/loadingPage";
import {useTranslations} from "next-intl";
// import ApiKeys from "@/components/settings/ApiKeys";
import { useRouter } from "next/navigation";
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
  const { accessToken, isLoading: isAuthLoading } = useAuth();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false); // 2FA: remember if 2FA is on
  const t = useTranslations("Settings");
  const twoFactorText = useTranslations("TwoFactorSettings"); // 2FA: texts of the 2FA section
  const router = useRouter();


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
        const [data, twoFactorStatus] = await Promise.all([ // 2FA: load the profile and the 2FA status together
          getMyProfile(accessToken),
          getTwoFactorStatus(accessToken), // 2FA: ask the backend for the 2FA status
        ])

        setTwoFactorEnabled(twoFactorStatus); // 2FA: save the 2FA status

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

  async function handleSaveChanges(): Promise<boolean> {
    if (!accessToken || !profile) return false;

    if (currentPassword || newPassword || confirmPassword) {
      if (!currentPassword || !newPassword || newPassword !== confirmPassword) {
        toast.error(t("invalidPasswordFields"));
        return false;
      }
    }

    setIsSaving(true);

    try {
      const tasks: {
        name: string;
        promise: Promise<unknown>;
      }[] = [];

      if (avatarRemove)
        tasks.push({ name: "Avatar", promise: RemoveAvatar(accessToken) });
      else if (avatarFile)
        tasks.push({ name: "Avatar", promise: uploadAvatar(accessToken, avatarFile) });

      if (coverRemover)
        tasks.push({ name: "Cover", promise: RemoveCover(accessToken) });
      else if (coverFile)
        tasks.push({ name: "Cover", promise: uploadCover(accessToken, coverFile) });

      if (fullName !== (profile.fullName ?? ""))
        tasks.push({ name: "Full Name", promise: changefullName(accessToken, fullName) });

      if (username !== profile.username)
        tasks.push({ name: "Username", promise: changeUsername(accessToken, username) });

      if (bio !== (profile.bio ?? ""))
        tasks.push({ name: "Bio", promise: changeBio(accessToken, bio) });

      if (email !== profile.email)
        tasks.push({ name: "Email", promise: changeEmail(accessToken, email) });

      const results = await Promise.allSettled(
        tasks.map((task) => task.promise)
      );

      const failed = results.map((result, index) => result.status === "rejected" ? tasks[index].name : null).filter((name) => name !== null);

      if (newPassword) {
        try {
          await changePassword( accessToken, currentPassword, newPassword, confirmPassword );
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
        } catch {
          failed.push("Password");
        }
      }

      const updatedProfile = await getMyProfile(accessToken);
      setProfile(updatedProfile);

      if (failed.length > 0) {
        toast.error(`Failed: ${failed.join(", ")}`);
        return false;
      }

      setAvatarFile(null);
      setCoverFile(null);
      setAvatarRemove(false);
      setCoverRemover(false);

      if (tasks.length === 0 && !newPassword) {
        toast.info(t("noChangesToSave"));
      } else {
        toast.success(t("changesSaved"));
      }

      return true;
    } catch (error) {
      console.error(error);
      toast.error(t("failedToSaveChanges"));
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  // async function handleSaveChanges() {

  //   setIsSaving(true);
  //   try {
      
  //     if (avatarRemove)
  //       await RemoveAvatar(accessToken);
  //     else if (avatarFile)
  //       await uploadAvatar(accessToken, avatarFile);
  //     if (coverRemover)
  //       await RemoveCover(accessToken);
  //     else if (coverFile)
  //       await uploadCover(accessToken, coverFile);
  //     if (fullName && fullName !== profile?.fullName)
  //       await changefullName(accessToken, fullName)
  //     if (username && username !== profile?.username)
  //       await changeUsername(accessToken, username);
  //     if (bio && bio !== profile?.bio)
  //       await changeBio(accessToken, bio);
  //     if (email && email !== profile?.email)
  //       await changeEmail(accessToken, email)
  //     if (newPassword && currentPassword && newPassword === confirmPassword)
  //       await changePassword(accessToken, currentPassword, newPassword, confirmPassword);

  //     const updatedProfile = await getMyProfile(accessToken)
  //     setProfile(updatedProfile);
  //     setAvatarFile(null);
  //     setCoverFile(null);
  //     setIsSaving(false);

  //     toast.success("saved change");
  //   } catch (error) {
  //     console.error("Failed to save changes:", error);
  //     setIsSaving(false);
  //     return (false);
  //   } finally {
  //     setIsSaving(false);
  //   }
  //   return (true);
  // }


  async function handleDeleteAccount() {
    const confirmed = window.confirm(t("confirmDeleteAccount"));

    if (!confirmed) return;

    try {
      await DeleteAccontAuth(accessToken);

      window.location.replace("/login");
    } catch (error) {
      console.error("Failed to delete account:", error);
      alert(t("failedToDeleteAccount"));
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
              <Label htmlFor="fullName" className="font-bold">{t("fullName")}</Label>

                <Input
                  id="fullName"
                  minLength={2}
                  maxLength={20}
                  type="text"
                  placeholder={t("fullNamePlaceholder")}
                  value={fullName}
                  onChange={(event) => setfullName(event.target.value)}
                  className="py-6 bg-[#F3F5F9] border-[#DAE0E8]"
                />
              </div>

              {/* Username */}
              <div className="space-y-2">

                <Label htmlFor="username" className="font-bold">{t("username")}</Label>

                <Input
                  id="username"
                  minLength={3}
                  maxLength={20}
                  type="text"
                  placeholder={t("usernamePlaceholder")}
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="py-6 bg-[#F3F5F9] border-[#DAE0E8]"
                />

              </div>
            </div>

            {/* Email */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="email" className="font-bold">{t("email")}</Label>
              <Input
                id="email"
                maxLength={60}
                type="text"
                placeholder={t("emailPlaceholder")}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={twoFactorEnabled} // 2FA: lock the email while 2FA is on
                className="py-6 bg-[#F3F5F9] border-[#DAE0E8]"
              />
              {twoFactorEnabled && ( // 2FA: only show this when 2FA is on
                <p className="text-xs text-gray-600">{twoFactorText("emailLocked")}</p> // 2FA: explain why the email is locked
              )}{/* 2FA: end of this block */}
            </div>

            {/* Bio */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="bio" className="font-bold">{t("bio")}</Label>
              <Textarea
                id="bio"
                placeholder={t("bioPlaceholder")}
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
              <Label htmlFor="CurrentPassword" className="font-bold">{t("currentPassword")}</Label>
              <div className="relative">
                <Input
                  id="CurrentPassword"
                  minLength={8}
                  maxLength={40}
                  type={showCurrentPassword ? "text" : "password"}
                  placeholder={t("currentPasswordPlaceholder")}
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  className="w-full py-5 ps-12 bg-[#F3F5F9] border-[#DAE0E8]"
                />

                <Button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute inset-y-0 start-2 my-auto h-8 w-8 p-0 text-gray-500 hover:text-[#0055FF]"
                  aria-label={showCurrentPassword ? t("hidePassword"): t("showPassword")}
                >
                  {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </Button>
              </div>
            </div>

            {/* New Password */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="NewPassword" className="font-bold">{t("newPassword")}</Label>
              <div className="relative">
                <Input
                  id="NewPassword"
                  minLength={8}
                  maxLength={40}
                  type={showNewPassword ? "text" : "password"}
                  placeholder={t("newPasswordPlaceholder")}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="w-full py-5 ps-12 bg-[#F3F5F9] border-[#DAE0E8]"
                />

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute inset-y-0 start-2 my-auto h-8 w-8 p-0 text-gray-500 hover:text-[#0055FF]"
                     
                  aria-label={showNewPassword ? t("hidePassword") : t("showPassword")}
                >
                  {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </Button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="ConfirmPassword" className="font-bold">{t("confirmPasswordPlaceholder")}</Label>
              <div className="relative">
                <Input
                  id="ConfirmPassword"
                  minLength={8}
                  maxLength={40}
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder={t("confirmPasswordPlaceholder")}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full py-5 ps-12 bg-[#F3F5F9] border-[#DAE0E8]"
                />

                <Button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 start-2 my-auto h-8 w-8 p-0 text-gray-500 hover:text-[#0055FF]"
                  aria-label={showConfirmPassword ? t("hidePassword") : t("showPassword")}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </Button>
              </div>
            </div>

            <TwoFactorSettings // 2FA: show the 2FA section
              accessToken={accessToken} // 2FA: token of the logged in user
              enabled={twoFactorEnabled} // 2FA: tell the section if 2FA is on
              onChange={(enabled) => { // 2FA: called after 2FA is turned on or off
                setTwoFactorEnabled(enabled); // 2FA: update the status on the page
                setEmail(profile?.email ?? ""); // 2FA: put back the saved email
              }} // 2FA: end of this block
            />{/* 2FA: end of this tag */}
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
                  {t("deleteAccount")}
                </Button>
              } />

              <AlertDialogContent className="bg-[#F3F5F9]">
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {t("deleteAccountTitle")}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {t("deleteAccountDescription")}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>
                    {t("cancel")}
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    className="bg-red-600 text-white hover:bg-red-700"
                  >
                    {t("delete")}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/developers")}
                disabled={isSaving}
                className="text-gray-800 border-[#DAE0E8]"
              >
                API
              </Button>
            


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
                  {t("saveChanges")}
                </Button>
              } />

              <DialogContent className="bg-[#F3F5F9]">
                <DialogHeader>
                  <DialogTitle>
                    {t("saveChangesTitle")}
                  </DialogTitle>
                  <DialogDescription>
                    {t("saveChangesDescription")}
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose render={
                    <Button variant="outline" disabled={isSaving}>
                      {t("cancel")}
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
                    {isSaving ? t("saving") : t("confirmSave")}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            </div>

          </CardFooter>

        </Card>
        
      </div>
      )}
    </>
  );
};

export default Settings;