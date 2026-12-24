"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Eye, EyeOff, Shield } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminPasswordModal({ open, onClose, user }) {
  const [showPasswords, setShowPasswords] = useState({
    new: false,
    confirm: false,
  });
  const [passwords, setPasswords] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const { adminChangePwdMutation } = useAuth();

  useEffect(() => {
    if (!open) {
      setPasswords({ newPassword: "", confirmPassword: "" });
      setShowPasswords({ new: false, confirm: false });
    }
  }, [open]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!passwords.newPassword || !passwords.confirmPassword) {
      return toast.error("Please fill in all password fields");
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error("Passwords do not match");
    }
    if (passwords.newPassword.length < 8) {
      return toast.error("Password must be at least 8 characters long");
    }

    // useApiMutation extracts `id` for URL and sends the rest as body
    adminChangePwdMutation.mutate(
      { id: user.id, newPassword: passwords.newPassword },
      {
        onSuccess: () => {
          setPasswords({ newPassword: "", confirmPassword: "" });
          onClose();
        },
      },
    );
  };

  const toggle = (field) =>
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));

  const handleClose = () => {
    setPasswords({ newPassword: "", confirmPassword: "" });
    setShowPasswords({ new: false, confirm: false });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            Change Password for {user?.firstName} {user?.lastName}
          </DialogTitle>
        </DialogHeader>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
          <p className="text-sm text-yellow-800">
            <strong>Admin Action:</strong> You are changing the password for
            user "{user?.username}". The user will need to use this new password
            to log in.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* newPassword field */}
          <div>
            <Label htmlFor="newPassword">New Password</Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showPasswords.new ? "text" : "password"}
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, newPassword: e.target.value }))
                }
                placeholder="Enter new password for user"
                className="pr-10"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => toggle("new")}
              >
                {showPasswords.new ? (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {/* confirmPassword field */}
          <div>
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showPasswords.confirm ? "text" : "password"}
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords((p) => ({
                    ...p,
                    confirmPassword: e.target.value,
                  }))
                }
                placeholder="Confirm new password"
                className="pr-10"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => toggle("confirm")}
              >
                {showPasswords.confirm ? (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          <div className="text-sm text-gray-500">
            <p>Password requirements:</p>
            <ul className="list-disc list-inside mt-1 space-y-1">
              <li>At least 8 characters long</li>
              <li>Will replace the user's current password immediately</li>
              <li>User must use this password for next login</li>
            </ul>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={adminChangePwdMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={adminChangePwdMutation.isPending}>
              {adminChangePwdMutation.isPending
                ? "Changing..."
                : "Change Password"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
