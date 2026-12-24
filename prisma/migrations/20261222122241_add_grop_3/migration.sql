/*
  Warnings:

  - A unique constraint covering the columns `[branch_id,name]` on the table `groups` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "groups_branch_id_name_key" ON "groups"("branch_id", "name");
