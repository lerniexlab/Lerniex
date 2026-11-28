import type Dockerode from "dockerode";

export class Container {
  public id: string;

  constructor(private readonly container: Dockerode.Container) {
    this.id = container.id;
  }

  async start(): Promise<void> {
    await this.container.start();
  }

  async stop(maxWaitSeconds = 5): Promise<void> {
    try {
      await this.container.stop({ t: maxWaitSeconds });
    } catch (err: any) {
      if (err.statusCode !== 304 && err.statusCode !== 404) {
        throw err;
      }
    }
  }

  async remove(): Promise<void> {
    try {
      await this.container.remove({ force: true, v: true });
    } catch (err: any) {
      if (err.statusCode !== 404) {
        throw err;
      }
    }
  }

  async wait(): Promise<any> {
    return this.container.wait();
  }

  async getLogs(): Promise<{ stdout: string; stderr: string }> {
    const logs = await this.container.logs({
      stdout: true,
      stderr: true,
      follow: false,
    });

    // Docker multiplexed logs need to be parsed
    let stdout = "";
    let stderr = "";

    const buffer = Buffer.isBuffer(logs) ? logs : Buffer.from(logs as any);
    let offset = 0;

    while (offset < buffer.length) {
      if (offset + 8 > buffer.length) break;
      const type = buffer.readUInt8(offset);
      const length = buffer.readUInt32BE(offset + 4);
      offset += 8;

      if (offset + length > buffer.length) break;
      const payload = buffer.toString("utf-8", offset, offset + length);
      if (type === 1) {
        stdout += payload;
      } else if (type === 2) {
        stderr += payload;
      }
      offset += length;
    }

    return { stdout, stderr };
  }

  async inspect(): Promise<Dockerode.ContainerInspectInfo> {
    return this.container.inspect();
  }

  async attach(options: Dockerode.ContainerAttachOptions): Promise<NodeJS.ReadWriteStream> {
    return this.container.attach(options);
  }
}
