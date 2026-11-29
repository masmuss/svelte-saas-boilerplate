CREATE INDEX "account_provider_account_idx" ON "account" USING btree ("provider_id","account_id");--> statement-breakpoint
CREATE INDEX "member_user_org_idx" ON "member" USING btree ("user_id","organization_id");--> statement-breakpoint
CREATE INDEX "organizationRole_org_role_idx" ON "organization_role" USING btree ("organization_id","role");--> statement-breakpoint
CREATE INDEX "usage_record_org_period_idx" ON "usage_record" USING btree ("organization_id","period_start" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "notification_user_created_idx" ON "notification" USING btree ("user_id","created_at" DESC NULLS LAST) WHERE "notification"."audience" = 'user';--> statement-breakpoint
CREATE INDEX "notification_platform_created_idx" ON "notification" USING btree ("created_at" DESC NULLS LAST) WHERE "notification"."audience" = 'platform';