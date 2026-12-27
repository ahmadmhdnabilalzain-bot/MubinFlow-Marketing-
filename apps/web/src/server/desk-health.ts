// Whether the chat desk's last tick failed, one for the whole process: the
// ticker says so and the health address reads it. Kept apart so that
// asking loads nothing of the desk.
const slot = globalThis as unknown as { __mubinDeskDown?: boolean };

export const noteDesk = (down: boolean) => { slot.__mubinDeskDown = down; };

export const deskIsDown = () => slot.__mubinDeskDown === true;
