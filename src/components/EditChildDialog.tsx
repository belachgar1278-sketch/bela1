"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Child {
  id: string;
  name: string;
  age: number;
}

interface EditChildDialogProps {
  isOpen: boolean;
  onClose: () => void;
  child: Child;
  onSave: (id: string, name: string, age: number) => void;
}

const EditChildDialog: React.FC<EditChildDialogProps> = ({
  isOpen,
  onClose,
  child,
  onSave,
}) => {
  const [name, setName] = useState(child.name);
  const [age, setAge] = useState<number | string>(child.age);

  useEffect(() => {
    if (child) {
      setName(child.name);
      setAge(child.age);
    }
  }, [child]);

  const handleSave = () => {
    if (name.trim() && age && Number(age) > 0) {
      onSave(child.id, name.trim(), Number(age));
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Child Profile</DialogTitle>
          <DialogDescription>
            Make changes to {child.name}'s profile here. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="age" className="text-right">
              Age
            </Label>
            <Input
              id="age"
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditChildDialog;