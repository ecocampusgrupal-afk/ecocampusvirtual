<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep each EcoCampus screen in its own TanStack route and reusable visual elements in components/ecocampus; this preserves direct links and shared navigation.
- All academic selectors must use the shared universities module and reset dependent selections through changeAffiliation; this keeps the hierarchy consistent across screens.
- Cloud-backed user actions use the generated browser client under row-level security; public catalog reads use a server publishable client for safe SSR.
- Clearly distinguish source-design sample materials and conversations from real Cloud records; sample owners cannot receive actual requests or payments.
- Use private Cloud media storage with signed URLs because workspace policy disallows public buckets.
- Password creation and recovery share the schema and auth-error translator in src/lib/auth-feedback.ts to keep validation consistent and prevent raw service errors reaching users.
- Keep commission status in the shared session query and use the existing commission RPCs; do not change database objects for the commission flow.
